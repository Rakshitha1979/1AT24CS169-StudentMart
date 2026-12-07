import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

function validateAddressPayload(body) {
  const houseBuilding = String(body.houseBuilding || "").trim();
  const street = String(body.street || "").trim();
  const area = String(body.area || "").trim();
  const rawLine = String(body.addressLine || "").trim();
  const composedLine =
    rawLine || [houseBuilding, street, area].filter(Boolean).join(", ");

  const fields = {
    label: String(body.label || "Campus").trim().slice(0, 40) || "Campus",
    fullName: String(body.fullName || "").trim(),
    phone: String(body.phone || "").trim(),
    houseBuilding,
    street,
    area,
    addressLine: composedLine,
    city: String(body.city || "").trim(),
    state: String(body.state || "").trim(),
    pincode: String(body.pincode || "").trim(),
    isDefault: Boolean(body.isDefault)
  };

  if (
    !fields.fullName ||
    !fields.phone ||
    !fields.addressLine ||
    !fields.city ||
    !fields.state ||
    !fields.pincode
  ) {
    return { error: "Full name, phone, address details, city, state, and PIN code are required." };
  }

  if (!/^\d{6}$/.test(fields.pincode)) {
    return { error: "Please enter a valid 6-digit PIN code." };
  }

  return { data: fields };
}

function formatSummaryAddress(addr) {
  if (!addr) return "";
  return `${addr.addressLine}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
}

// GET saved addresses
router.get("/", async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("savedAddresses");
    res.json({ addresses: user?.savedAddresses || [] });
  } catch (error) {
    next(error);
  }
});

// ADD new saved address
router.post("/", async (req, res, next) => {
  try {
    const { error, data } = validateAddressPayload(req.body);
    if (error) return res.status(400).json({ message: error });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const shouldBeDefault = data.isDefault || user.savedAddresses.length === 0;
    if (shouldBeDefault) {
      user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.savedAddresses.push({ ...data, isDefault: shouldBeDefault });
    if (shouldBeDefault) {
      user.address = formatSummaryAddress(data);
    }

    await user.save();
    res.status(201).json({
      message: "Delivery address saved.",
      addresses: user.savedAddresses
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE existing saved address
router.put("/:addressId", async (req, res, next) => {
  try {
    const { addressId } = req.params;
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({ message: "Invalid address ID." });
    }

    const { error, data } = validateAddressPayload(req.body);
    if (error) return res.status(400).json({ message: error });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const target = user.savedAddresses.id(addressId);
    if (!target) {
      return res.status(404).json({ message: "Address not found." });
    }

    if (data.isDefault) {
      user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    target.label = data.label;
    target.fullName = data.fullName;
    target.phone = data.phone;
    target.houseBuilding = data.houseBuilding;
    target.street = data.street;
    target.area = data.area;
    target.addressLine = data.addressLine;
    target.city = data.city;
    target.state = data.state;
    target.pincode = data.pincode;
    target.isDefault = data.isDefault || target.isDefault;

    if (target.isDefault) {
      user.address = formatSummaryAddress(target);
    }

    await user.save();
    res.json({
      message: "Delivery address updated.",
      addresses: user.savedAddresses
    });
  } catch (error) {
    next(error);
  }
});

// SET default address
router.patch("/:addressId/default", async (req, res, next) => {
  try {
    const { addressId } = req.params;
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({ message: "Invalid address ID." });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const target = user.savedAddresses.id(addressId);
    if (!target) {
      return res.status(404).json({ message: "Address not found." });
    }

    user.savedAddresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === addressId;
    });
    user.address = formatSummaryAddress(target);

    await user.save();
    res.json({
      message: "Default delivery address updated.",
      addresses: user.savedAddresses
    });
  } catch (error) {
    next(error);
  }
});

// DELETE saved address
router.delete("/:addressId", async (req, res, next) => {
  try {
    const { addressId } = req.params;
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({ message: "Invalid address ID." });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const target = user.savedAddresses.id(addressId);
    if (!target) {
      return res.status(404).json({ message: "Address not found." });
    }

    const wasDefault = target.isDefault;
    target.deleteOne();

    if (wasDefault && user.savedAddresses.length > 0) {
      user.savedAddresses[0].isDefault = true;
      user.address = formatSummaryAddress(user.savedAddresses[0]);
    } else if (user.savedAddresses.length === 0) {
      user.address = "";
    }

    await user.save();
    res.json({
      message: "Delivery address removed.",
      addresses: user.savedAddresses
    });
  } catch (error) {
    next(error);
  }
});

export default router;
