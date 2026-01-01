import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true, // Improves query performance when fetching comments by book
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // Helps with user-specific queries if needed
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000, // Optional: limit comment length
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null, // Explicitly null if no rating given
    },
  },
  {
    timestamps: true, // Gives createdAt and updatedAt automatically — keep this!
  }
);

// Compound index for efficient fetching of comments by book (most common query)
commentSchema.index({ bookId: 1, createdAt: -1 });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;