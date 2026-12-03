import express from "express";
import ContactMessage from "../models/ContactMessage.js";

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/", async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const subject =
      typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        message: "Name, email, subject, and message are all required."
      });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (message.length < 10) {
      return res.status(400).json({
        message: "Please write a message of at least 10 characters."
      });
    }

    const doc = await ContactMessage.create({
      name: name.slice(0, 80),
      email: email.slice(0, 120),
      subject: subject.slice(0, 140),
      message: message.slice(0, 2000)
    });

    res.status(201).json({
      message: "Thank you for contacting StudentMart! Your message has been saved.",
      id: doc._id
    });
  } catch (error) {
    next(error);
  }
});

export default router;
