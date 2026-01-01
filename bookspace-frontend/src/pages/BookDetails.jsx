import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Comments state
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // Rating state
  const [userRating, setUserRating] = useState(0);
  const [ratingMessage, setRatingMessage] = useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/books/${id}`);
        setBook(res.data);
      } catch (err) {
        console.error("Error fetching book:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/comments/${id}`);
        setComments(res.data);
      } catch (err) {
        console.error("Error fetching comments:", err);
      }
    };

    fetchBook();
    fetchComments();
  }, [id]);

  const toggleFullScreen = () => {
    const container = document.querySelector(".pdf-viewer-container");
    if (!document.fullscreenElement) {
      container.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullScreen(!isFullScreen);
  };

  // Handle rating submission
  const handleRate = async (rating) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setRatingMessage("Please log in to rate");
      setTimeout(() => setRatingMessage(""), 3000);
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/books/${id}/rate`,
        { rating }, // ← Must be { rating: number }
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setUserRating(rating);
      setRatingMessage("Thank you for your rating!");
      setTimeout(() => setRatingMessage(""), 3000);

      // Refresh book to update average rating
      setBook(res.data.book || res.data);
    } catch (err) {
      console.error("Rating error:", err.response?.data || err);
      setRatingMessage("Failed to submit rating");
      setTimeout(() => setRatingMessage(""), 3000);
    }
  };

  // Handle comment submission
  const handleComment = async () => {
    if (!newComment.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to comment");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/comments/${id}`,
        { text: newComment.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh comments list immediately
      const commentsRes = await axios.get(`http://localhost:5000/api/comments/${id}`);
      setComments(commentsRes.data);
      setNewComment("");
    } catch (err) {
      console.error("Comment error:", err.response?.data || err);
      alert("Failed to post comment");
    }
  };

  const renderStars = (rating, interactive = false, currentUserRating = 0) => {
    if (!rating || rating === 0) return <span style={{ color: "#64748b" }}>No ratings yet</span>;

    const full = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const empty = 5 - full - (hasHalf ? 1 : 0);

    return (
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        {[...Array(5)].map((_, i) => {
          const starValue = i + 1;
          let fillColor = "#475569"; // empty

          if (interactive) {
            if (starValue <= currentUserRating) fillColor = "#fbbf24";
            else if (starValue <= Math.round(rating)) fillColor = "#fbbf24";
          } else {
            if (starValue <= full) fillColor = "#fbbf24";
            else if (hasHalf && starValue === full + 1) fillColor = "#fbbf24";
          }

          return interactive ? (
            <button
              key={i}
              onClick={() => handleRate(starValue)}
              style={{
                background: "none",
                border: "none",
                fontSize: "28px",
                cursor: "pointer",
                color: fillColor,
              }}
              onMouseEnter={(e) => {
                if (starValue <= currentUserRating) return;
                e.target.style.color = "#fbbf24";
              }}
              onMouseLeave={(e) => {
                if (starValue <= currentUserRating) return;
                e.target.style.color = "#475569";
              }}
            >
              ★
            </button>
          ) : (
            <span key={i} style={{ color: fillColor, fontSize: "22px" }}>
              ★
            </span>
          );
        })}
        {!interactive && (
          <span style={{ marginLeft: "10px", color: "#e5e7eb", fontSize: "16px" }}>
            {rating.toFixed(1)} ({book?.ratingsCount || 0} ratings)
          </span>
        )}
      </div>
    );
  };

  const genreColors = {
    Fiction: "#3b82f6",
    Fantasy: "#8b5cf6",
    "Sci-Fi": "#10b981",
    Mystery: "#f59e0b",
    Romance: "#ec4899",
    Thriller: "#ef4444",
    Horror: "#1e293b",
    Biography: "#06b6d4",
    "Self-Help": "#84cc16",
    History: "#a16207",
    Poetry: "#d946ef",
    "Young Adult": "#f97316",
    Children: "#22c55e",
    Other: "#64748b",
  };

  const tagColor = book?.genre ? genreColors[book.genre] || "#64748b" : "#64748b";

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: "20px" }}>
        Loading book details...
      </div>
    );
  }

  if (!book) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#f87171" }}>
        <h2 style={{ fontSize: "42px" }}>Oops! Book Not Found</h2>
        <Link to="/" style={{ marginTop: "20px", padding: "16px 36px", backgroundColor: "#2563eb", color: "#f8fafc", borderRadius: "16px", textDecoration: "none" }}>
          ← Back to Home
        </Link>
      </div>
    );
  }

  const pdfUrl = `http://localhost:5000${book.pdfUrl}`;

  return (
    <div style={{ padding: "40px 20px", maxWidth: "1600px", margin: "0 auto" }}>
      <Link
        to="/"
        style={{
          color: "#94a3b8",
          fontSize: "16px",
          marginBottom: "30px",
          display: "inline-block",
          textDecoration: "none",
        }}
      >
        ← Back to Home
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: "60px", marginTop: "20px" }}>
        {/* Left: Book Info */}
        <div>
          {book.coverImage ? (
            <img
              src={`http://localhost:5000${book.coverImage}`}
              alt={book.title}
              style={{
                width: "100%",
                maxWidth: "420px",
                borderRadius: "20px",
                boxShadow: "0 25px 50px rgba(0, 0, 0, 0.7)",
                marginBottom: "40px",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                maxWidth: "420px",
                height: "620px",
                backgroundColor: "#1e293b",
                borderRadius: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b",
                fontSize: "26px",
                marginBottom: "40px",
              }}
            >
              No cover available
            </div>
          )}

          <h1 style={{ fontSize: "48px", color: "#f8fafc", margin: "0 0 16px" }}>
            {book.title}
          </h1>

          <p style={{ fontSize: "26px", color: "#94a3b8", marginBottom: "24px" }}>
            by {book.author}
          </p>

          {book.genre && (
            <div
              style={{
                display: "inline-block",
                padding: "12px 28px",
                backgroundColor: tagColor + "33",
                color: tagColor,
                border: `2px solid ${tagColor}`,
                borderRadius: "999px",
                fontSize: "18px",
                fontWeight: "600",
                marginBottom: "40px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              {book.genre}
            </div>
          )}

          {/* Average Rating */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ color: "#f8fafc", marginBottom: "12px" }}>Average Rating</h3>
            {renderStars(book.averageRating)}
          </div>

          {/* User Rating */}
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ color: "#f8fafc", marginBottom: "12px" }}>Your Rating</h3>
            {renderStars(book.averageRating, true, userRating)}
            {ratingMessage && (
              <p style={{ marginTop: "10px", color: ratingMessage.includes("Thank") ? "#86efac" : "#f87171" }}>
                {ratingMessage}
              </p>
            )}
          </div>

          {book.description ? (
            <p style={{ fontSize: "18px", lineHeight: "1.8", color: "#e5e7eb" }}>
              {book.description}
            </p>
          ) : (
            <p style={{ color: "#64748b", fontStyle: "italic" }}>
              No description available.
            </p>
          )}
        </div>

        {/* Right: PDF Viewer + Comments */}
        <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
          {/* PDF Viewer */}
          <div
            className="pdf-viewer-container"
            style={{
              backgroundColor: "#0f172a",
              borderRadius: "20px",
              padding: "30px",
              boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
              height: "95vh",
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ color: "#f8fafc", margin: 0 }}>
                Reading: {book.title}
              </h2>
              <button
                onClick={toggleFullScreen}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#2563eb",
                  color: "#f8fafc",
                  border: "none",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                {isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
              </button>
            </div>

            <iframe
              src={pdfUrl}
              title="PDF Reader"
              style={{
                flex: 1,
                width: "100%",
                border: "none",
                borderRadius: "12px",
                backgroundColor: "#1e293b",
              }}
              allowFullScreen
            />
          </div>

          {/* Comments Section */}
          <div style={{ backgroundColor: "#0f172a", borderRadius: "20px", padding: "30px", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
            <h2 style={{ color: "#f8fafc", marginBottom: "30px" }}>Comments ({comments.length})</h2>

            {/* Add Comment */}
            {localStorage.getItem("token") ? (
              <div style={{ marginBottom: "40px" }}>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts about this book..."
                  style={{
                    width: "100%",
                    height: "120px",
                    padding: "16px",
                    borderRadius: "12px",
                    border: "1px solid #334155",
                    backgroundColor: "#1e293b",
                    color: "#e5e7eb",
                    fontSize: "16px",
                    resize: "vertical",
                    marginBottom: "16px",
                  }}
                />
                <button
                  onClick={handleComment}
                  disabled={!newComment.trim()}
                  style={{
                    padding: "12px 28px",
                    backgroundColor: newComment.trim() ? "#2563eb" : "#334155",
                    color: "#f8fafc",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: newComment.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  Post Comment
                </button>
              </div>
            ) : (
              <p style={{ color: "#94a3b8", fontStyle: "italic", marginBottom: "30px" }}>
                Please log in to leave a comment.
              </p>
            )}

            {/* Comments List */}
            {comments.length === 0 ? (
              <p style={{ color: "#94a3b8" }}>No comments yet. Be the first to share your thoughts!</p>
            ) : (
              <div>
                {comments.map((comment) => (
                  <div
                    key={comment._id}
                    style={{
                      padding: "20px 0",
                      borderBottom: "1px solid #334155",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                      <p style={{ color: "#e5e7eb", fontWeight: "600" }}>
                        {comment.user?.email || "Anonymous"}
                      </p>
                      <p style={{ color: "#94a3b8", fontSize: "14px" }}>
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p style={{ color: "#e5e7eb", lineHeight: "1.6" }}>{comment.text}</p>
                    {comment.rating && (
                      <div style={{ marginTop: "10px" }}>
                        Rating: {renderStars(comment.rating)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;