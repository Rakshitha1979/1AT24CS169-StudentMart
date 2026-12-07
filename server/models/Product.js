import mongoose from "mongoose";

export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Books",
  "Stationery",
  "Laptop Accessories",
  "Bags & Backpacks",
  "Hostel Essentials",
  "Accessories",
  "Lab & Engineering",
  "Daily Use",
  "Clothing",
  "Other"
];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0, default: 0 },
    category: {
      type: String,
      required: true,
      enum: PRODUCT_CATEGORIES
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    imageUrl: { type: String, default: "" },
    images: [{ type: String }],
    rating: { type: Number, min: 0, max: 5, default: 0 },
    specifications: [
      {
        label: { type: String, trim: true },
        value: { type: String, trim: true }
      }
    ],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
