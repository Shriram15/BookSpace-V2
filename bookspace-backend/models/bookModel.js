import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  description: String,
  genre: { type: String, required: true },
  pdfUrl: { type: String, required: true },
  coverImage: String,
  averageRating: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0 },
  ratings: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // ← Standardize to userId
      rating: { type: Number, min: 1, max: 5 },
    },
  ],
  createdAt: { type: Date, default: Date.now },
}, {
  strictPopulate: false, // ← FIX: Allows populate even if path not exact
});

// Index for fast rating queries
bookSchema.index({ ratings: 1 });

const Book = mongoose.model("Book", bookSchema);

export default Book;