import Comment from "../models/commentModel.js";

// Add a comment
export const addComment = async (req, res) => {
  try {
    const { text, rating } = req.body;

    const comment = new Comment({
      bookId: req.params.id, // book id from URL
      userId: req.user.id, // comes from auth middleware
      text,
      rating,
    });

    await comment.save();
    res.status(201).json({ message: "Comment added", comment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all comments for a book
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ bookId: req.params.id })
      .populate("userId", "username") // shows username, not full user
      .sort({ createdAt: -1 }); // newest first (optional)

    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
