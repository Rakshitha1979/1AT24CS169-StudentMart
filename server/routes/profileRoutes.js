import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatProfileUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || "",
    department: user.department || "",
    year: user.year || "",
    address: user.address || "",
    savedAddresses: user.savedAddresses || []
  };
}

// VIEW PROFILE
router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json({ user: formatProfileUser(user) });
  } catch (error) {
    next(error);
  }
});

// EDIT PROFILE (only logged-in user's own profile)
router.put("/me", protect, async (req, res, next) => {
  try {
    const { name, email, phone, department, year, address } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name is required." });
    }

    if (typeof email !== "string" || !emailPattern.test(email.trim())) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          name: name.trim().slice(0, 80),
          email: normalizedEmail,
          phone: typeof phone === "string" ? phone.trim().slice(0, 20) : "",
          department:
            typeof department === "string" ? department.trim().slice(0, 80) : "",
          year: typeof year === "string" ? year.trim().slice(0, 30) : "",
          address: typeof address === "string" ? address.trim().slice(0, 250) : ""
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({
      message: "Profile updated successfully.",
      user: formatProfileUser(user)
    });
  } catch (error) {
    next(error);
  }
});

// CHANGE PASSWORD
router.put("/change-password", protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Both current and new passwords are required."
      });
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters."
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect."
      });
    }

    const samePassword = await bcrypt.compare(newPassword, user.password);
    if (samePassword) {
      return res.status(400).json({
        message: "Choose a different password from your current one."
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({
      message: "Password changed successfully."
    });
  } catch (error) {
    next(error);
  }
});

export default router;
