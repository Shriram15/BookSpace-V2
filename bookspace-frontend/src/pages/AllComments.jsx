import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AllComments = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserComments = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please log in to view your comments");
          return;
        }
        const res = await axios.get("http://localhost:5000/api/comments/user", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setComments(res.data || []);
      } catch (err) {
        console.error("Error fetching user comments:", err.response?.data || err);
        setError("Failed to load comments: " + (err.response?.data?.error || "Server error"));
      } finally {
        setLoading(false);
      }
    };
    fetchUserComments();
  }, []);

  // Group comments by book
  const groupedComments = comments.reduce((acc, comment) => {
    const bookId = comment.bookId?._id;
    if (bookId) {
      if (!acc[bookId]) {
        acc[bookId] = { book: comment.bookId, comments: [] };
      }
      acc[bookId].comments.push(comment);
    }
    return acc;
  }, {});

  if (loading) return <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading your comments...</p>;
  if (error) return <p style={{ textAlign: "center", color: "#f87171" }}>{error}</p>;

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      <h1 style={{ textAlign: "center", color: "#f8fafc", marginBottom: "40px" }}>
        💬 My Comments
      </h1>
      {Object.keys(groupedComments).length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "18px" }}>
          You haven't posted any comments yet.
        </p>
      ) : (
        Object.values(groupedComments).map(({ book, comments }) => (
          <div key={book._id} style={{ marginBottom: "60px" }}>
            <h2 style={{ color: "#e5e7eb", marginBottom: "20px" }}>
              Comments on <Link to={`/books/${book._id}`} style={{ color: "#2563eb", textDecoration: "none" }}>{book.title}</Link>
            </h2>
            {comments.map((comment) => (
              <div key={comment._id} style={{ padding: "20px", backgroundColor: "#1e293b", borderRadius: "12px", marginBottom: "20px" }}>
                <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "10px" }}>
                  {new Date(comment.createdAt).toLocaleDateString()}
                </p>
                <p style={{ color: "#e5e7eb", lineHeight: "1.6" }}>{comment.text}</p>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
};
export default AllComments;