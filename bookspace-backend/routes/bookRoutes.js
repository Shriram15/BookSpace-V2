import express from "express";
import multer from "multer";
import Book from "../models/bookModel.js";
import {auth} from "../middleware/auth.js";
import {adminOnly} from "../middleware/adminOnly.js";
import mongoose from "mongoose";


const router = express.Router();

/* ---------- MULTER CONFIG ---------- */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* ---------- ADMIN: UPLOAD BOOK ---------- */
router.post(
  "/",
  auth,
  adminOnly,
  upload.fields([
    { name: "pdf", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { title, author, description, genre } = req.body;

      // Required fields
      if (!title || !author || !genre) {
        return res.status(400).json({ 
          error: "Title, author, and genre are required" 
        });
      }

      if (!req.files?.pdf || req.files.pdf.length === 0) {
        return res.status(400).json({ error: "PDF file is required" });
      }

      // Validate genre - only allow predefined genres
      const validGenres = [
        "Fiction", "Non-Fiction", "Fantasy", "Sci-Fi", "Mystery",
        "Romance", "Thriller", "Horror", "Biography", "Self-Help",
        "History", "Poetry", "Young Adult", "Children", "Other"
      ];

      const trimmedGenre = genre.trim();
      if (!validGenres.includes(trimmedGenre)) {
        return res.status(400).json({ 
          error: `Invalid genre. Must be one of: ${validGenres.join(", ")}` 
        });
      }

      const newBook = new Book({
        title: title.trim(),
        author: author.trim(),
        description: description?.trim() || "",
        genre: trimmedGenre,
        pdfUrl: `/uploads/${req.files.pdf[0].filename}`,
        coverImage: req.files.cover ? `/uploads/${req.files.cover[0].filename}` : null,
      });

      await newBook.save();

      res.status(201).json({
        message: "Book uploaded successfully",
        book: newBook,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

/* ---------- GET ALL BOOKS ---------- */
/* ---------- GET ALL BOOKS WITH SEARCH ---------- */
router.get("/", async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 12 } = req.query;

    let query = {};

    // Text search in title or author
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } }, // case-insensitive
        { author: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by genre
    if (genre) {
      query.genre = { $regex: genre, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const books = await Book.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Book.countDocuments(query);

    res.json({
      books,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ---------- GET SINGLE BOOK ---------- */
/* ---------- GET SINGLE BOOK ---------- */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID format first
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID format" });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(book);
  } catch (err) {
    console.error("Error fetching single book:", err); // Log for debugging
    res.status(500).json({ error: "Internal server error" });
  }
});
// ... existing imports and routes ...

/* ---------- ADMIN: DELETE BOOK ---------- */
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    // Delete the book
    await Book.findByIdAndDelete(id);

    // Optional: also delete all comments for this book
    await Comment.deleteMany({ bookId: id });

    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    console.error("Delete book error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;