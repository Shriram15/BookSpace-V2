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
  ratings: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rating: { type: Number, min: 1, max: 5 },
  }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Book", bookSchema);