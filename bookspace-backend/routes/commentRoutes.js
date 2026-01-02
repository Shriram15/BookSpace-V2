import express from "express";
import Comment from "../models/commentModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// POST comment
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { text, rating } = req.body;

    console.log("Posting comment:", { bookId, userId: req.user.id, text: text?.substring(0, 50) + "..." }); // Debug log

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Comment text is required" });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ error: "Rating must be 1-5" });
    }

    const comment = new Comment({
      bookId,
      userId: req.user.id, // Ensure userId is saved
      text: text.trim(),
      rating,
    });

    await comment.save();

    // Populate for response
    await comment.populate([
      { path: "userId", select: "email" },
      { path: "bookId", select: "title" }
    ]);

    console.log("Comment saved:", comment._id); // Debug log

    res.status(201).json(comment);
  } catch (err) {
    console.error("Comment POST error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET comments for book (all users)
router.get("/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;
    const comments = await Comment.find({ bookId })
      .populate([
        { path: "userId", select: "email" },
        { path: "bookId", select: "title" }
      ])
      .sort({ createdAt: -1 });

    console.log("Fetched comments for book", bookId, "count:", comments.length); // Debug log

    res.json(comments);
  } catch (err) {
    console.error("Comment GET error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET user's own comments (for My Comments page)
router.get("/user", auth, async (req, res) => {
  try {
    console.log("Fetching comments for user:", req.user.id); // Debug log

    const comments = await Comment.find({ userId: req.user.id }) // Use userId
      .populate([
        { path: "bookId", select: "title author" }, // ← FIX: Populate book title/author
        { path: "userId", select: "email" } // ← FIX: Populate user email
      ])
      .sort({ createdAt: -1 });

    console.log("Found comments for user:", comments.length); // Debug log

    res.json(comments);
  } catch (err) {
    console.error("User comments GET error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;