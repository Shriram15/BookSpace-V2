import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  rating: { type: Number, min: 1, max: 5, default: null },
}, { timestamps: true, strictPopulate: false });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;