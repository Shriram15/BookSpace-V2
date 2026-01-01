import express from "express";
import mongoose from "mongoose";
import Comment from "../models/commentModel.js";
import Book from "../models/bookModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// POST comment
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { text } = req.body;
    const { bookId } = req.params;

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const comment = new Comment({
      bookId,
      userId: req.user.id,
      text: text.trim(),
    });

    await comment.save();

    // Populate user email for frontend
    await comment.populate("userId", "email");

    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET comments for book
router.get("/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;
    const comments = await Comment.find({ bookId }).sort({ createdAt: -1 }).populate("userId", "email");
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
// GET user's own comments
router.get("/user", auth, async (req, res) => {
  try {
    const comments = await Comment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("bookId", "title");
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;