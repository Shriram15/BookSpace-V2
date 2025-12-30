import express from "express";
import Comment from "../models/commentModel.js";
import Book from "../models/bookModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();   // ← THIS LINE WAS MISSING!

/*
=====================================
ADD COMMENT (AUTH REQUIRED)
POST /api/comments/:bookId
=====================================
*/
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { text, rating } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const comment = new Comment({
      bookId,
      userId: req.user.id,
      text: text.trim(),
      rating: rating ? Number(rating) : undefined,
    });

    await comment.save();
    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/*
=====================================
GET COMMENTS FOR A BOOK
GET /api/comments/:bookId
=====================================
*/
router.get("/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;

    const comments = await Comment.find({ bookId })
      .populate("userId", "username")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/*
=====================================
GET ALL COMMENTS (optional - for admin or all comments page)
GET /api/comments
=====================================
*/
router.get("/", async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate("userId", "username")
      .populate("bookId", "title")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;   // ← Must have this at the end