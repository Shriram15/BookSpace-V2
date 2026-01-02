import express from "express";
import multer from "multer";
import mongoose from "mongoose"; // ← CRITICAL: This was missing
import Book from "../models/bookModel.js";
import Comment from "../models/commentModel.js"; // For comment cleanup
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";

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
      console.error("Upload error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

/* ---------- GET ALL BOOKS WITH SEARCH ---------- */
router.get("/", async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 12 } = req.query;

    let query = {};

    // Text search in title or author
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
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
    console.error("Get books error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ---------- GET SINGLE BOOK ---------- */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(book);
  } catch (err) {
    console.error("Error fetching single book:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/* ---------- ADMIN: DELETE BOOK ---------- */
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    // Delete book
    await Book.findByIdAndDelete(id);

    // Optional: delete associated comments
    await Comment.deleteMany({ bookId: id });

    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    console.error("Delete book error:", err);
    res.status(500).json({ error: "Server error" });
  }
});
/* ---------- ADMIN: UPDATE BOOK ---------- */
router.patch("/:id", auth, adminOnly, upload.single("cover"), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, description, genre } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    // Validate genre if provided
    if (genre) {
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
    }

    const updateData = {
      title: title ? title.trim() : undefined,
      author: author ? author.trim() : undefined,
      description: description ? description.trim() : undefined,
      genre: genre ? genre.trim() : undefined,
    };

    // Update cover if new file uploaded
    if (req.file) {
      updateData.coverImage = `/uploads/${req.file.filename}`;
    }

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    const updatedBook = await Book.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedBook) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json({ message: "Book updated successfully", book: updatedBook });
  } catch (err) {
    console.error("Update book error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ---------- RATE A BOOK ---------- */
router.post("/:id/rate", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    // Validation
    if (!rating || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be an integer between 1 and 5" });
    }

    // Find book
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    // Remove existing rating from this user (makes it editable)
    book.ratings = book.ratings.filter(r => r.userId.toString() !== req.user.id);

    // Add/update rating
    book.ratings.push({ userId: req.user.id, rating });

    // Recalculate average
    const total = book.ratings.reduce((sum, r) => sum + r.rating, 0);
    book.averageRating = total / book.ratings.length;
    book.ratingsCount = book.ratings.length;

    await book.save();

    // Populate for response
    await book.populate([{ path: "ratings.userId", select: "email" }]);

    res.json({ message: "Rating updated successfully", book });
  } catch (err) {
    console.error("Rating error:", err);
    res.status(500).json({ error: "Server error" });
  }
});
export default router;