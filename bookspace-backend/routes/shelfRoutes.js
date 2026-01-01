import express from "express";
import User from "../models/userModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// === ADD OR UPDATE BOOK TO SHELF ===
// POST /api/shelves/:bookId
// Body: { "status": "to-read" or "done" }
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const bookId = req.params.bookId;

    if (!["to-read", "done"].includes(status)) {
      return res.status(400).json({ error: "Invalid shelf status. Use 'to-read' or 'done'" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove if already exists (to avoid duplicates)
    user.shelves = user.shelves.filter(
      (item) => item.book.toString() !== bookId
    );

    // Add new entry
    user.shelves.push({
      book: bookId,
      status,
    });

    await user.save();

    res.json({ message: "Book added to shelf successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// === GET USER'S SHELF BY STATUS ===
// GET /api/shelves/to-read  OR  /api/shelves/done
router.get("/:status", auth, async (req, res) => {
  try {
    const { status } = req.params;

    if (!["to-read", "done"].includes(status)) {
      return res.status(400).json({ error: "Invalid status. Use 'to-read' or 'done'" });
    }

    const user = await User.findById(req.user.id).populate({
      path: "shelves.book",
      select: "title author pdfUrl averageRating ratingsCount",
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const shelvedBooks = user.shelves
      .filter((item) => item.status === status)
      .map((item) => item.book);

    res.json(shelvedBooks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// === OPTIONAL: Get full shelf overview (both to-read and done) ===
// GET /api/shelves
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "shelves.book",
      select: "title author pdfUrl",
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const shelf = {
      "to-read": [],
      "done": [],
    };

    user.shelves.forEach((item) => {
      if (item.status === "to-read") shelf["to-read"].push(item.book);
      if (item.status === "done") shelf["done"].push(item.book);
    });

    res.json(shelf);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
/* ---------- REMOVE BOOK FROM SHELF ---------- */
router.delete("/:bookId", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const initialLength = user.shelves.length;

    // Remove all entries with this bookId (in case duplicates)
    user.shelves = user.shelves.filter(
      (item) => item.book.toString() !== req.params.bookId
    );

    if (user.shelves.length === initialLength) {
      return res.status(404).json({ error: "Book not found in your shelf" });
    }

    await user.save();

    res.json({ message: "Book removed from shelf successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
/* ---------- GET RECOMMENDATIONS BASED ON USER SHELF ---------- */
router.get("/recommendations", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("shelves.book");

    if (!user || user.shelves.length === 0) {
      return res.json({ books: [] });
    }

    // Get unique genres from user's shelves
    const userGenres = [...new Set(user.shelves.map(item => item.book.genre).filter(g => g))];

    if (userGenres.length === 0) {
      return res.json({ books: [] });
    }

    // Find books with matching genres (limit 10, exclude user's own shelves)
    const userShelfIds = user.shelves.map(item => item.book._id);
    const recommendations = await Book.find({
      genre: { $in: userGenres },
      _id: { $nin: userShelfIds },
    })
    .sort({ averageRating: -1 })
    .limit(10);

    res.json({ books: recommendations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;