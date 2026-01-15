import express from "express";
import User from "../models/userModel.js";
import Book from "../models/bookModel.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/* ---------- ADD OR UPDATE BOOK TO SHELF ---------- */
router.post("/:bookId", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const { bookId } = req.params;

    if (!["to-read", "done"].includes(status)) {
      return res.status(400).json({ error: "Invalid shelf status" });
    }

    const bookExists = await Book.exists({ _id: bookId });
    if (!bookExists) {
      return res.status(404).json({ error: "Book not found" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Remove duplicates
    user.shelves = user.shelves.filter(
      item => item.book.toString() !== bookId
    );

    user.shelves.push({
      book: bookId,
      status,
      lastPage: 1,
      bookmarks: [],
    });

    await user.save();
    res.json({ message: "Book added to shelf successfully" });
  } catch (err) {
    console.error("Shelf add error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- GET RECOMMENDATIONS (KEEP FIRST) ---------- */
router.get("/recommendations", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("shelves.book");
    if (!user || !user.shelves.length) {
      return res.json({ books: [] });
    }

    const genreSet = new Set();
    const userBookIds = [];

    user.shelves.forEach(item => {
      if (item.book) {
        userBookIds.push(item.book._id);
        if (Array.isArray(item.book.genres)) {
          item.book.genres.forEach(g => genreSet.add(g));
        } else if (item.book.genre) {
          genreSet.add(item.book.genre);
        }
      }
    });

    let recommendations = [];

    if (genreSet.size > 0) {
      recommendations = await Book.find({
        $or: [
          { genre: { $in: [...genreSet] } },
          { genres: { $in: [...genreSet] } }
        ],
        _id: { $nin: userBookIds }
      })
        .sort({ averageRating: -1 })
        .limit(10);
    }

    if (recommendations.length === 0) {
      recommendations = await Book.find()
        .sort({ averageRating: -1 })
        .limit(10);
    }

    res.json({ books: recommendations });
  } catch (err) {
    console.error("Recommendations error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- GET FULL SHELF ---------- */
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("shelves.book");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const shelf = { "to-read": [], "done": [] };
    user.shelves.forEach(item => {
      if (item.book && shelf[item.status]) {
        shelf[item.status].push(item.book);
      }
    });

    res.json(shelf);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- GET SHELF BY STATUS (KEEP LAST) ---------- */
router.get("/:status", auth, async (req, res) => {
  try {
    const { status } = req.params;
    if (!["to-read", "done"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const user = await User.findById(req.user.id).populate("shelves.book");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const books = user.shelves
      .filter(item => item.status === status)
      .map(item => item.book);

    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- REMOVE BOOK FROM SHELF ---------- */
router.delete("/:bookId", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.shelves = user.shelves.filter(
      item => item.book.toString() !== req.params.bookId
    );

    await user.save();
    res.json({ message: "Book removed from shelf" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- UPDATE LAST READ PAGE (AUTO PROGRESS) ---------- */
router.patch("/:bookId/page", auth, async (req, res) => {
  const { page, totalPages } = req.body;

  if (!page || page < 1) {
    return res.status(400).json({ error: "Invalid page number" });
  }

  const user = await User.findById(req.user.id);
  const shelf = user.shelves.find(
    s => s.book.toString() === req.params.bookId
  );

  if (!shelf) {
    // Auto-create shelf entry
    user.shelves.push({
      book: req.params.bookId,
      status: "to-read",
      lastPage: page,
      totalPages
    });
  } else {
    // 🔥 NEVER DECREASE PROGRESS
    shelf.lastPage = Math.max(shelf.lastPage || 1, page);
    if (totalPages) shelf.totalPages = totalPages;

    // Auto DONE
    if (totalPages && shelf.lastPage >= totalPages) {
      shelf.status = "done";
    }
  }

  await user.save();

  res.json({
    lastPage: page,
    progress: totalPages
      ? Math.round((page / totalPages) * 100)
      : null
  });
});


/* ---------- ADD BOOKMARK ---------- */
router.post("/:bookId/bookmark", auth, async (req, res) => {
  const { page } = req.body;

  const user = await User.findById(req.user.id);
  const shelf = user.shelves.find(
    s => s.book.toString() === req.params.bookId
  );

  if (!shelf) {
    return res.status(400).json({ error: "Book not in shelf" });
  }

  if (!shelf.bookmarks.some(b => b.page === page)) {
    shelf.bookmarks.push({ page });
  }

  await user.save();
  res.json({ bookmarks: shelf.bookmarks });
});
// POST /api/shelves/:bookId/bookmark
export const addBookmark = async (req, res) => {
  const userId = req.user.id;
  const { bookId } = req.params;
  const { page } = req.body;

  if (!page || page < 1) {
    return res.status(400).json({ message: "Invalid page number" });
  }

  const user = await User.findById(userId);

  let shelfItem = user.shelves.find(
    (s) => s.book.toString() === bookId
  );

  // ✅ CREATE shelf entry if it doesn't exist
  if (!shelfItem) {
    shelfItem = {
      book: bookId,
      status: "to-read",
      lastPage: page,
      bookmarks: []
    };
    user.shelves.push(shelfItem);
  }

  // ✅ Prevent duplicate bookmarks
  const exists = shelfItem.bookmarks.some(
    (b) => b.page === page
  );

  if (!exists) {
    shelfItem.bookmarks.push({ page });
  }

  // ✅ Update lastPage but DO NOT reset progress
  shelfItem.lastPage = Math.max(shelfItem.lastPage || 1, page);

  await user.save();

  res.json(shelfItem.bookmarks);
};



/* ---------- REMOVE BOOKMARK ---------- */
router.delete("/:bookId/bookmark/:page", auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  const shelf = user.shelves.find(
    s => s.book.toString() === req.params.bookId
  );

  shelf.bookmarks = shelf.bookmarks.filter(
    b => b.page !== Number(req.params.page)
  );

  await user.save();
  res.json({ bookmarks: shelf.bookmarks });
});


export default router;
