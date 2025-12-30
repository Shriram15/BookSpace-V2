import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/books/${id}`);
        setBook(res.data);
        setError("");
      } catch (err) {
        console.error("Error fetching book:", err);
        setError("Book not found or server error");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const addToShelf = async (status) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to add books to your shelf");
      return;
    }

    setAdding(true);
    setMessage("");

    try {
      await axios.post(
        `http://localhost:5000/api/shelves/${book._id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const statusText = status === "to-read" ? "To-Read" : "Done";
      setMessage(`✅ Added to ${statusText} shelf!`);

      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      if (err.response?.status === 400) {
        setMessage("⚠️ Already in your shelf");
      } else {
        setMessage("❌ Failed to add to shelf");
      }
      setTimeout(() => setMessage(""), 4000);
    } finally {
      setAdding(false);
    }
  };

  const renderStars = (rating) => {
    if (!rating || rating === 0) return <span style={{ color: "#64748b" }}>No ratings yet</span>;

    const full = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const empty = 5 - full - (hasHalf ? 1 : 0);

    return (
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        {[...Array(full)].map((_, i) => (
          <span key={`full-${i}`} style={{ color: "#fbbf24", fontSize: "22px" }}>★</span>
        ))}
        {hasHalf && <span style={{ color: "#fbbf24", fontSize: "22px" }}>☆</span>}
        {[...Array(empty)].map((_, i) => (
          <span key={`empty-${i}`} style={{ color: "#475569", fontSize: "22px" }}>☆</span>
        ))}
        <span style={{ marginLeft: "10px", color: "#e5e7eb", fontSize: "16px" }}>
          {rating.toFixed(1)} ({book.ratingsCount || 0} ratings)
        </span>
      </div>
    );
  };

  // Genre tag color mapping (same as BookList)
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
      <div style={{ textAlign: "center", padding: "120px", color: "#94a3b8", fontSize: "18px" }}>
        Loading book details...
      </div>
    );
  }

  if (error || !book) {
    return (
      <div style={{ textAlign: "center", padding: "120px" }}>
        <h2 style={{ color: "#f87171", marginBottom: "20px" }}>
          {error || "Book not found"}
        </h2>
        <Link to="/" style={{ color: "#2563eb", fontSize: "18px" }}>
          ← Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}>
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: "60px",
          marginTop: "20px",
          alignItems: "start",
        }}
      >
        {/* Large Cover */}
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
                display: "block",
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
                textAlign: "center",
                padding: "20px",
              }}
            >
              No cover available
            </div>
          )}
        </div>

        {/* Book Info */}
        <div>
          <h1
            style={{
              fontSize: "48px",
              margin: "0 0 16px",
              color: "#f8fafc",
              lineHeight: "1.2",
            }}
          >
            {book.title}
          </h1>

          <p
            style={{
              fontSize: "26px",
              color: "#94a3b8",
              marginBottom: "24px",
            }}
          >
            by {book.author}
          </p>

          {/* Genre Tag */}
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

          <div style={{ marginBottom: "40px" }}>
            {renderStars(book.averageRating)}
          </div>

          {book.description ? (
            <p
              style={{
                fontSize: "18px",
                lineHeight: "1.8",
                color: "#e5e7eb",
                marginBottom: "50px",
              }}
            >
              {book.description}
            </p>
          ) : (
            <p style={{ color: "#64748b", fontStyle: "italic", marginBottom: "50px" }}>
              No description available.
            </p>
          )}

          {/* Add to Shelf Buttons */}
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            <button
              onClick={() => addToShelf("to-read")}
              disabled={adding}
              style={{
                padding: "16px 32px",
                backgroundColor: "#2563eb",
                color: "#f8fafc",
                border: "none",
                borderRadius: "16px",
                fontSize: "18px",
                fontWeight: "600",
                cursor: adding ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                boxShadow: "0 8px 20px rgba(37, 99, 235, 0.4)",
                transition: "all 0.3s ease",
                opacity: adding ? 0.7 : 1,
              }}
              onMouseEnter={(e) => !adding && (e.currentTarget.style.backgroundColor = "#1d4ed8")}
              onMouseLeave={(e) => !adding && (e.currentTarget.style.backgroundColor = "#2563eb")}
            >
              📖 Add to To-Read
            </button>

            <button
              onClick={() => addToShelf("done")}
              disabled={adding}
              style={{
                padding: "16px 32px",
                backgroundColor: "#16a34a",
                color: "#f8fafc",
                border: "none",
                borderRadius: "16px",
                fontSize: "18px",
                fontWeight: "600",
                cursor: adding ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                boxShadow: "0 8px 20px rgba(22, 163, 74, 0.4)",
                transition: "all 0.3s ease",
                opacity: adding ? 0.7 : 1,
              }}
              onMouseEnter={(e) => !adding && (e.currentTarget.style.backgroundColor = "#15803d")}
              onMouseLeave={(e) => !adding && (e.currentTarget.style.backgroundColor = "#16a34a")}
            >
              ✅ Mark as Done
            </button>
          </div>

          {/* Success/Error Message */}
          {message && (
            <div
              style={{
                marginTop: "30px",
                padding: "16px 24px",
                backgroundColor: message.includes("✅") ? "#166534" : "#7f1d1d",
                color: message.includes("✅") ? "#86efac" : "#fca5a5",
                borderRadius: "12px",
                textAlign: "center",
                fontSize: "17px",
                fontWeight: "500",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetails;