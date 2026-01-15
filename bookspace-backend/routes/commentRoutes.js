import express from "express";
import mongoose from "mongoose";
import Comment from "../models/commentModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// POST comment
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { text, rating } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const comment = new Comment({
      bookId,
      userId: req.user.id,
      text: text.trim(),
      rating,
    });

    await comment.save();

    await comment.populate("userId", "email username");

    res.status(201).json(comment);
  } catch (err) {
    console.error("Comment POST error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// GET user's own comments (for My Comments page)
router.get("/user", auth, async (req, res) => {
  try {
    const comments = await Comment.find({ userId: req.user.id })
      .populate("bookId", "title")
      .populate("userId", "email username")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    console.error("User comments GET error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// GET comments for book (all users)
router.get("/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;

    const comments = await Comment.find({ bookId })
      .populate("userId", "email username") // ← FIX: Correct path and select
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    console.error("Comments GET error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});



export default router;