import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

async function getPopulatedWishlist(userId) {
  const user = await User.findById(userId).populate("wishlist");
  return (user?.wishlist || []).filter(Boolean);
}

// GET logged-in user's wishlist
router.get("/", async (req, res, next) => {
  try {
    const items = await getPopulatedWishlist(req.user._id);
    res.json({ items });
  } catch (error) {
    next(error);
  }
});

// ADD product to wishlist (prevents duplicates)
router.post("/:productId", async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { wishlist: product._id } }
    );

    const items = await getPopulatedWishlist(req.user._id);
    res.status(200).json({ message: "Added to wishlist.", items });
  } catch (error) {
    next(error);
  }
});

// TOGGLE product in wishlist
router.post("/toggle/:productId", async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const user = await User.findById(req.user._id).select("wishlist");
    const exists = (user?.wishlist || []).some(
      (id) => id.toString() === productId
    );

    if (exists) {
      await User.updateOne(
        { _id: req.user._id },
        { $pull: { wishlist: product._id } }
      );
    } else {
      await User.updateOne(
        { _id: req.user._id },
        { $addToSet: { wishlist: product._id } }
      );
    }

    const items = await getPopulatedWishlist(req.user._id);
    res.json({ wishlisted: !exists, items });
  } catch (error) {
    next(error);
  }
});

// REMOVE product from wishlist
router.delete("/:productId", async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $pull: { wishlist: productId } }
    );

    const items = await getPopulatedWishlist(req.user._id);
    res.json({ message: "Removed from wishlist.", items });
  } catch (error) {
    next(error);
  }
});

export default router;
