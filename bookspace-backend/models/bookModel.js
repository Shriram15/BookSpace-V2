import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  genre: { type: String, default: "" },
  pdfUrl: { type: String, required: true },
  averageRating: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0 },
});

export default mongoose.model("Book", bookSchema);