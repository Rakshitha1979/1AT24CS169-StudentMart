import express from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import { generateInvoicePdf } from "../utils/generateInvoicePdf.js";

const router = express.Router();

const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_FEE = 40;
const ONLINE_METHODS = ["UPI", "CARD", "NETBANKING"];

function computeDeliveryFee(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
}

function isRazorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_KEY_ID.trim() &&
      process.env.RAZORPAY_KEY_SECRET.trim()
  );
}

function validateShippingAddress(shippingAddress) {
  const requiredAddress = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "pincode"
  ];
  if (
    !shippingAddress ||
    requiredAddress.some((k) => !String(shippingAddress[k] || "").trim())
  ) {
    return false;
  }
  return true;
}

async function reserveOrderItems(items) {
  const decremented = [];
  const orderItems = [];
  let subtotal = 0;

  try {
    for (const requested of items) {
      if (
        !mongoose.isValidObjectId(requested.productId) ||
        !Number.isInteger(Number(requested.quantity)) ||
        Number(requested.quantity) < 1
      ) {
        throw Object.assign(new Error("Invalid cart item."), { status: 400 });
      }

      const qty = Number(requested.quantity);
      const product = await Product.findOneAndUpdate(
        { _id: requested.productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!product) {
        throw Object.assign(
          new Error(
            "A product is unavailable or has insufficient stock. Refresh your cart."
          ),
          { status: 409 }
        );
      }

      decremented.push({ id: product._id, quantity: qty });
      subtotal += product.price * qty;
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: qty,
        imageUrl: product.imageUrl
      });
    }

    return { orderItems, subtotal, decremented };
  } catch (error) {
    for (const item of decremented) {
      await Product.updateOne(
        { _id: item.id },
        { $inc: { stock: item.quantity } }
      ).catch(() => {});
    }
    throw error;
  }
}

async function restoreOrderStock(orderItems) {
  for (const item of orderItems) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    ).catch(() => {});
  }
}

// Public-to-authenticated payment capability check (never exposes secret)
router.get("/payment-config", protect, (_req, res) => {
  const configured = isRazorpayConfigured();
  res.json({
    onlinePaymentsEnabled: configured,
    keyId: configured ? process.env.RAZORPAY_KEY_ID : null,
    methods: ["COD", "UPI", "CARD", "NETBANKING"]
  });
});

// Validate cart stock & compute authoritative totals before checkout
router.post("/validate-stock", protect, async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ valid: false, message: "Your cart is empty." });
    }

    const issues = [];
    let subtotal = 0;

    for (const requested of items) {
      if (
        !mongoose.isValidObjectId(requested.productId) ||
        !Number.isInteger(Number(requested.quantity)) ||
        Number(requested.quantity) < 1
      ) {
        issues.push({ productId: requested.productId, message: "Invalid cart item." });
        continue;
      }

      const product = await Product.findById(requested.productId).lean();
      if (!product) {
        issues.push({
          productId: requested.productId,
          message: "Product is no longer available."
        });
        continue;
      }

      if (product.stock < Number(requested.quantity)) {
        issues.push({
          productId: product._id,
          name: product.name,
          availableStock: product.stock,
          message:
            product.stock === 0
              ? `${product.name} is out of stock.`
              : `Only ${product.stock} unit(s) of ${product.name} available.`
        });
        continue;
      }

      subtotal += product.price * Number(requested.quantity);
    }

    const deliveryFee = computeDeliveryFee(subtotal);
    return res.status(issues.length > 0 ? 409 : 200).json({
      valid: issues.length === 0,
      issues,
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee
    });
  } catch (error) {
    next(error);
  }
});

// Place Cash on Delivery order
router.post("/", protect, async (req, res, next) => {
  const { items, shippingAddress, clientRequestId } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !validateShippingAddress(shippingAddress)) {
    return res.status(400).json({
      message: "Cart items and complete delivery address are required."
    });
  }

  if (clientRequestId) {
    const existing = await Order.findOne({
      user: req.user._id,
      clientRequestId: String(clientRequestId)
    });
    if (existing) {
      return res.status(200).json(existing);
    }
  }

  let reserved;
  try {
    reserved = await reserveOrderItems(items);
    const deliveryFee = computeDeliveryFee(reserved.subtotal);
    const totalAmount = reserved.subtotal + deliveryFee;

    const order = await Order.create({
      user: req.user._id,
      items: reserved.orderItems,
      shippingAddress,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
      subtotal: reserved.subtotal,
      deliveryFee,
      totalAmount,
      clientRequestId: clientRequestId ? String(clientRequestId) : ""
    });

    res.status(201).json(order);
  } catch (error) {
    if (reserved?.decremented) {
      for (const item of reserved.decremented) {
        await Product.updateOne(
          { _id: item.id },
          { $inc: { stock: item.quantity } }
        ).catch(() => {});
      }
    }
    next(error);
  }
});

// Create Razorpay Test Mode order for UPI / Card / Net Banking
router.post("/razorpay/create-order", protect, async (req, res, next) => {
  const { items, shippingAddress, paymentMethod, clientRequestId } = req.body;

  if (!isRazorpayConfigured()) {
    return res.status(503).json({
      message:
        "Razorpay test credentials are not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env or use Cash on Delivery."
    });
  }

  if (!ONLINE_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ message: "Select a valid online payment method." });
  }

  if (!Array.isArray(items) || items.length === 0 || !validateShippingAddress(shippingAddress)) {
    return res.status(400).json({
      message: "Cart items and complete delivery address are required."
    });
  }

  if (clientRequestId) {
    const existing = await Order.findOne({
      user: req.user._id,
      clientRequestId: String(clientRequestId)
    });
    if (existing && existing.razorpayOrderId) {
      return res.json({
        order: existing,
        razorpayOrderId: existing.razorpayOrderId,
        amount: Math.round(existing.totalAmount * 100),
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID
      });
    }
  }

  let reserved;
  try {
    reserved = await reserveOrderItems(items);
    const deliveryFee = computeDeliveryFee(reserved.subtotal);
    const totalAmount = reserved.subtotal + deliveryFee;
    const amountPaise = Math.round(totalAmount * 100);

    const auth = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `sm_${Date.now()}`
      })
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      throw Object.assign(
        new Error(rzpData?.error?.description || "Unable to initialize Razorpay payment."),
        { status: 502 }
      );
    }

    const order = await Order.create({
      user: req.user._id,
      items: reserved.orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
      subtotal: reserved.subtotal,
      deliveryFee,
      totalAmount,
      razorpayOrderId: rzpData.id,
      clientRequestId: clientRequestId ? String(clientRequestId) : ""
    });

    res.status(201).json({
      order,
      razorpayOrderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    if (reserved?.decremented) {
      for (const item of reserved.decremented) {
        await Product.updateOne(
          { _id: item.id },
          { $inc: { stock: item.quantity } }
        ).catch(() => {});
      }
    }
    next(error);
  }
});

// Verify Razorpay payment signature on the backend
router.post("/razorpay/verify", protect, async (req, res, next) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ message: "Razorpay is not configured." });
    }

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Incomplete payment verification details." });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      razorpayOrderId: razorpay_order_id
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (order.paymentStatus === "PAID") {
      return res.json({ message: "Payment already verified.", order });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    const validSignature =
      sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!validSignature) {
      order.paymentStatus = "FAILED";
      order.orderStatus = "CANCELLED";
      await order.save();
      await restoreOrderStock(order.items);
      return res.status(400).json({
        message: "Payment signature verification failed. Order was not confirmed."
      });
    }

    order.paymentStatus = "PAID";
    order.orderStatus = "CONFIRMED";
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    res.json({ message: "Payment verified successfully.", order });
  } catch (error) {
    next(error);
  }
});

// Mark abandoned/failed Razorpay payment and restore stock
router.post("/razorpay/fail", protect, async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.paymentStatus === "PAID") {
      return res.status(409).json({ message: "Paid order cannot be marked failed." });
    }

    if (order.orderStatus !== "CANCELLED") {
      order.paymentStatus = "FAILED";
      order.orderStatus = "CANCELLED";
      await order.save();
      await restoreOrderStock(order.items);
    }

    res.json({ message: "Payment cancelled and stock restored.", order });
  } catch (error) {
    next(error);
  }
});

// Customer's own orders
router.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

// Single order details (customer can only access their own order; admin can access any)
router.get("/:id", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const isOwner = order.user?._id?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not authorized to view this order." });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// Download PDF invoice (customer can only download their own order; admin can download any)
router.get("/:id/invoice", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const isOwner = order.user?._id?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        message: "You are not authorized to download this invoice."
      });
    }

    generateInvoicePdf(order, res);
  } catch (error) {
    next(error);
  }
});

// Admin: all orders
router.get("/", protect, requireAdmin, async (_req, res, next) => {
  try {
    res.json(await Order.find().populate("user", "name email").sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

// Admin: update order status
router.patch("/:id/status", protect, requireAdmin, async (req, res, next) => {
  try {
    const allowed = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];
    if (!allowed.includes(req.body.orderStatus)) {
      return res.status(400).json({ message: "Invalid order status." });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.orderStatus === "CANCELLED" || order.orderStatus === "DELIVERED") {
      return res.status(409).json({ message: "This order can no longer be changed." });
    }
    if (req.body.orderStatus === "CANCELLED") {
      await restoreOrderStock(order.items);
    }
    order.orderStatus = req.body.orderStatus;
    if (req.body.orderStatus === "DELIVERED" && order.paymentMethod === "COD") {
      order.paymentStatus = "PAID";
    }
    await order.save();
    res.json(order);
  } catch (error) {
    next(error);
  }
});

export default router;
