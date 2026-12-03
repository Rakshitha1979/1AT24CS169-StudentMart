import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireAdmin);

const customerFilter = {
  role: { $not: /^admin$/i }
};

// GET all customers with order counts (never exposes passwords)
router.get("/users", async (_req, res, next) => {
  try {
    const [users, orderStats] = await Promise.all([
      User.find(customerFilter)
        .select("name email role phone department year address createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate([
        {
          $group: {
            _id: "$user",
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [{ $ne: ["$orderStatus", "CANCELLED"] }, "$totalAmount", 0]
              }
            }
          }
        }
      ])
    ]);

    const statsMap = new Map(
      orderStats.map((s) => [String(s._id), s])
    );

    const enriched = users.map((u) => {
      const s = statsMap.get(String(u._id));
      return {
        ...u,
        orderCount: s?.orderCount || 0,
        totalSpent: s?.totalSpent || 0
      };
    });

    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

// GET individual customer order history
router.get("/users/:id/orders", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid customer ID." });
    }

    const customer = await User.findById(id)
      .select("name email role phone department year address createdAt")
      .lean();
    if (!customer) {
      return res.status(404).json({ message: "Customer not found." });
    }

    const orders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ customer, orders });
  } catch (error) {
    next(error);
  }
});

// GET admin dashboard statistics, recent orders, low-stock & chart data
router.get("/stats", async (_req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      users,
      productsCount,
      ordersCount,
      revenueAgg,
      statusAgg,
      dailyAgg,
      recentOrders,
      lowStockProducts
    ] = await Promise.all([
      User.countDocuments(customerFilter),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "CANCELLED" },
            paymentStatus: { $ne: "FAILED" },
            $or: [
              { paymentStatus: "PAID" },
              { paymentMethod: "COD", orderStatus: "DELIVERED" }
            ]
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" }
          }
        }
      ]),
      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 }
          }
        }
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: sevenDaysAgo },
            orderStatus: { $ne: "CANCELLED" },
            paymentStatus: { $ne: "FAILED" }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
            },
            orders: { $sum: 1 },
            revenue: { $sum: "$totalAmount" }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1 })
        .limit(8)
        .lean()
    ]);

    const ordersByStatus = {};
    statusAgg.forEach((row) => {
      ordersByStatus[row._id] = row.count;
    });

    res.json({
      users,
      products: productsCount,
      orders: ordersCount,
      orderValue: revenueAgg[0]?.total || 0,
      ordersByStatus,
      dailySales: dailyAgg,
      recentOrders,
      lowStockProducts
    });
  } catch (error) {
    next(error);
  }
});

export default router;
