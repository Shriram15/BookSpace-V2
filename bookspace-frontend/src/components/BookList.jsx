import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

const BookList = ({ book }) => {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  // Detect if we are on a shelf page
  const isShelfPage = 
    window.location.pathname === "/to-read" || 
    window.location.pathname === "/done-reading";

  const renderStars = (rating) => {
    if (!rating || rating === 0) return <span style={{ color: "#64748b" }}>No ratings yet</span>;

    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    return (
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} style={{ color: "#fbbf24", fontSize: "18px" }}>★</span>
        ))}
        {hasHalf && <span style={{ color: "#fbbf24", fontSize: "18px" }}>☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} style={{ color: "#475569", fontSize: "18px" }}>☆</span>
        ))}
        <span style={{ marginLeft: "8px", color: "#e5e7eb", fontSize: "14px" }}>
          {rating.toFixed(1)}
        </span>
        {book.ratingsCount > 0 && (
          <span style={{ color: "#64748b", fontSize: "13px", marginLeft: "6px" }}>
            ({book.ratingsCount} {book.ratingsCount === 1 ? "rating" : "ratings"})
          </span>
        )}
      </div>
    );
  };

  // Genre tag color mapping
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

  const tagColor = genreColors[book.genre] || "#64748b";

  const addToShelf = async (status) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to add books to your shelf");
      return;
    }

    setAdding(true);

    try {
      await axios.post(
        `http://localhost:5000/api/shelves/${book._id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      if (err.response?.status !== 400) {
        alert("Failed to add to shelf");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm("Remove this book from your shelf?")) return;

    const token = localStorage.getItem("token");

    try {
      await axios.delete(`http://localhost:5000/api/shelves/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      window.location.reload(); // Refresh to update shelf
    } catch (err) {
      alert("Failed to remove book");
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#111624ff",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 6px 16px rgba(0, 0, 0, 0.4)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        cursor: "pointer",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-8px)";
        e.currentTarget.style.boxShadow = "0 12px 30px rgba(0, 0, 0, 0.6)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 6px 16px rgba(0, 0, 0, 0.4)";
      }}
    >
      <Link to={`/books/${book._id}`} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
        {/* Cover */}
        {book.coverImage ? (
          <img
            src={`http://localhost:5000${book.coverImage}`}
            alt={book.title}
            style={{ width: "100%", height: "280px", objectFit: "cover" }}
          />
        ) : (
          <div style={{
            height: "280px",
            backgroundColor: "#0f172a",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#94a3b8",
            padding: "20px",
            textAlign: "center",
          }}>
            <span style={{ fontSize: "18px" }}>{book.title}</span>
            <span style={{ fontSize: "14px" }}>by {book.author}</span>
          </div>
        )}

        {/* Rating */}
        <div style={{ padding: "12px 16px 8px" }}>
          {renderStars(book.averageRating)}
        </div>

        {/* Title & Author */}
        <div style={{ padding: "0 16px 16px" }}>
          <h3 style={{
            margin: "8px 0",
            fontSize: "17px",
            color: "#f8fafc",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}>
            {book.title}
          </h3>
          <p style={{ margin: "0", color: "#94a3b8", fontSize: "14px" }}>
            {book.author}
          </p>
        </div>
      </Link>

      {/* Clickable Genre Tag (Top-Left) */}
      {book.genre && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/?genre=${encodeURIComponent(book.genre)}`);
          }}
          style={{
            position: "absolute",
            top: "12px",
            left: "12px",
            padding: "6px 14px",
            backgroundColor: tagColor + "cc",
            color: "#ffffff",
            borderRadius: "999px",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
            transition: "all 0.2s ease",
            zIndex: 10,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = tagColor;
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = tagColor + "cc";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          {book.genre}
        </div>
      )}

      {/* Buttons in Top-Right */}
      <div
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          display: "flex",
          gap: "8px",
          zIndex: 10,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Add buttons only on non-shelf pages */}
        {!isShelfPage && (
          <>
            <button
              onClick={() => addToShelf("to-read")}
              disabled={adding}
              title="Add to To-Read"
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "#2563eb",
                color: "#f8fafc",
                border: "none",
                borderRadius: "50%",
                fontSize: "16px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(37,99,235,0.5)",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
            >
              📖
            </button>

            <button
              onClick={() => addToShelf("done")}
              disabled={adding}
              title="Mark as Done"
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "#16a34a",
                color: "#f8fafc",
                border: "none",
                borderRadius: "50%",
                fontSize: "16px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(22,163,74,0.5)",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#15803d")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#16a34a")}
            >
              ✅
            </button>
          </>
        )}

        {/* Single Delete button only on shelf pages */}
        {isShelfPage && (
          <button
            onClick={() => handleDelete(book._id)}
            title="Remove from shelf"
            style={{
              width: "36px",
              height: "36px",
              backgroundColor: "#dc2626",
              color: "#f8fafc",
              border: "none",
              borderRadius: "50%",
              fontSize: "18px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(220, 38, 38, 0.5)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#b91c1c")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#dc2626")}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

export default BookList;