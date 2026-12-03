import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();
const ALLOWED_CATEGORIES = [
  "Electronics",
  "Books",
  "Stationery",
  "Accessories",
  "Clothing",
  "Other"
];

// GET all products, with optional search, category and sorting
router.get("/", async (req, res, next) => {
  try {
    const { search, category, sort } = req.query;
    const filter = {};

    if (search && typeof search === "string") {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } }
      ];
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    let query = Product.find(filter);

    if (sort === "lowToHigh") {
      query = query.sort({ price: 1 });
    } else if (sort === "highToLow") {
      query = query.sort({ price: -1 });
    } else if (sort === "newest") {
      query = query.sort({ createdAt: -1 });
    }

    const products = await query.exec();
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// GET a single product
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// ADD a product (Admin only)
router.post(
  "/",
  protect,
  requireAdmin,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const { name, description, price, category, stock } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        typeof category !== "string" ||
        !ALLOWED_CATEGORIES.includes(category.trim())
      ) {
        return res.status(400).json({
          message: "Valid name, description, and category are required."
        });
      }

      const parsedPrice = Number(price);
      const parsedStock =
        stock === undefined || stock === "" ? 0 : Number(stock);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res
          .status(400)
          .json({ message: "Price must be a non-negative number." });
      }

      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res
          .status(400)
          .json({ message: "Stock must be a non-negative whole number." });
      }

      const imageUrl = req.file
        ? `/uploads/${req.file.filename}`
        : typeof req.body.imageUrl === "string"
        ? req.body.imageUrl.trim()
        : "";

      const product = await Product.create({
        name: name.trim().slice(0, 120),
        description: description.trim().slice(0, 2000),
        price: parsedPrice,
        category: category.trim(),
        stock: parsedStock,
        imageUrl
      });

      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  }
);

// UPDATE a product (Admin only)
router.put(
  "/:id",
  protect,
  requireAdmin,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid product ID." });
      }

      const existing = await Product.findById(id);
      if (!existing) {
        return res.status(404).json({ message: "Product not found." });
      }

      const { name, description, price, category, stock } = req.body;
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        typeof category !== "string" ||
        !ALLOWED_CATEGORIES.includes(category.trim())
      ) {
        return res.status(400).json({
          message: "Valid name, description, and category are required."
        });
      }

      const parsedPrice = Number(price);
      const parsedStock = Number(stock);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res
          .status(400)
          .json({ message: "Price must be a non-negative number." });
      }

      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res
          .status(400)
          .json({ message: "Stock must be a non-negative whole number." });
      }

      existing.name = name.trim().slice(0, 120);
      existing.description = description.trim().slice(0, 2000);
      existing.price = parsedPrice;
      existing.category = category.trim();
      existing.stock = parsedStock;
      if (req.file) {
        existing.imageUrl = `/uploads/${req.file.filename}`;
      }

      await existing.save();
      res.json(existing);
    } catch (error) {
      next(error);
    }
  }
);

// QUICK UPDATE stock (Admin only)
router.patch("/:id/stock", protect, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const parsedStock = Number(req.body.stock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res
        .status(400)
        .json({ message: "Stock must be a non-negative whole number." });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { stock: parsedStock } },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// DELETE a product (Admin only)
router.delete("/:id", protect, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.json({ message: "Product deleted successfully.", id: product._id });
  } catch (error) {
    next(error);
  }
});

export default router;
