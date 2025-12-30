import { useState } from "react";
import API from "../services/api";

const CommentForm = ({ bookId, onCommentAdded }) => {
  const [text, setText] = useState("");
  const [rating, setRating] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!text.trim()) {
      setError("Comment cannot be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("You must be logged in to comment");
        return;
      }

      const res = await API.post(
        `/comments/${bookId}`,
        { text, rating },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setText("");
      setRating("");
      onCommentAdded(res.data);
    } catch (err) {
      setError("Failed to add comment");
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h4>Add a Comment</h4>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <textarea
        rows="4"
        placeholder="Write your comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <br />

      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="">Rating (optional)</option>
        <option value="1">1 ⭐</option>
        <option value="2">2 ⭐</option>
        <option value="3">3 ⭐</option>
        <option value="4">4 ⭐</option>
        <option value="5">5 ⭐</option>
      </select>

      <br /><br />

      <button type="submit">Post Comment</button>
    </form>
  );
};

export default CommentForm;
