import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AdminBookManager = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get("http://localhost:5000/api/books", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBooks(data.books || data);
    } catch (err) {
      console.error(err);
      alert("Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookId, title) => {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("No login token found");
      return;
    }

    try {
      const res = await axios.delete(`http://localhost:5000/api/books/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setBooks(books.filter(b => b._id !== bookId));
      alert("Book deleted successfully!");
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Unknown error";
      alert(`Delete failed: ${msg}`);
      console.error("Delete error:", err.response || err);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      <h1 style={{ textAlign: "center", color: "#f8fafc", marginBottom: "40px" }}>
        Admin - Manage Books
      </h1>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <Link
          to="/admin/upload"
          style={{
            padding: "10px 20px",
            backgroundColor: "#2563eb",
            color: "white",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          + Upload New Book
        </Link>
      </div>

      {loading ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading books...</p>
      ) : books.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>No books in the library yet.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "30px",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {books.map((book) => (
            <div
              key={book._id}
              style={{
                backgroundColor: "#111624ff",
                borderRadius: "12px",
                padding: "20px",
                color: "#e5e7eb",
                boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
              }}
            >
              {book.coverImage && (
                <img
                  src={`http://localhost:5000${book.coverImage}`}
                  alt={book.title}
                  style={{
                    width: "100%",
                    height: "300px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "16px",
                  }}
                />
              )}
              <h3 style={{ margin: "0 0 8px", fontSize: "20px" }}>{book.title}</h3>
              <p style={{ margin: "0 0 16px", color: "#94a3b8" }}>by {book.author}</p>

              <button
                onClick={() => handleDelete(book._id, book.title)}
                style={{
                  width: "100%",
                  padding: "12px",
                  backgroundColor: "#dc2626",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Delete Book
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBookManager;