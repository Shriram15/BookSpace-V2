import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5 }, // optional
  },
  { timestamps: true }
); // remove timestamps if you don't want it

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
