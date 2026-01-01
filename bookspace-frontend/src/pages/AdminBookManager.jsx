import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const validGenres = [
  "Fiction", "Non-Fiction", "Fantasy", "Sci-Fi", "Mystery",
  "Romance", "Thriller", "Horror", "Biography", "Self-Help",
  "History", "Poetry", "Young Adult", "Children", "Other"
];

const AdminBookManager = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingBook, setEditingBook] = useState(null); // For modal

  useEffect(() => {
    fetchBooks();
  }, []);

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
    if (!window.confirm(`Delete "${title}" permanently?`)) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/books/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBooks(books.filter(b => b._id !== bookId));
      alert("Book deleted successfully");
    } catch (err) {
      alert("Failed to delete book");
    }
  };

  const handleEdit = (book) => {
    setEditingBook({ ...book, newCover: null });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingBook) return;

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("title", editingBook.title);
    formData.append("author", editingBook.author);
    formData.append("description", editingBook.description);
    formData.append("genre", editingBook.genre);
    if (editingBook.newCover) formData.append("cover", editingBook.newCover);

    try {
      await axios.patch(`http://localhost:5000/api/books/${editingBook._id}`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setEditingBook(null);
      fetchBooks(); // Refresh list
      alert("Book updated successfully");
    } catch (err) {
      alert("Failed to update book");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditingBook(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setEditingBook(prev => ({ ...prev, newCover: e.target.files[0] }));
  };

  if (loading) return <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div>;

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      <h1 style={{ textAlign: "center", color: "#f8fafc", marginBottom: "40px" }}>
        Admin - Manage Books
      </h1>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <Link to="/admin/upload" style={{ padding: "10px 20px", backgroundColor: "#2563eb", color: "white", borderRadius: "8px", textDecoration: "none" }}>
          + Upload New Book
        </Link>
      </div>

      {books.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>No books in the library yet.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "30px", maxWidth: "1200px", margin: "0 auto" }}>
          {books.map((book) => (
            <div key={book._id} style={{ backgroundColor: "#111624ff", borderRadius: "12px", padding: "20px", color: "#e5e7eb", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}>
              {book.coverImage && (
                <img
                  src={`http://localhost:5000${book.coverImage}`}
                  alt={book.title}
                  style={{ width: "100%", height: "300px", objectFit: "cover", borderRadius: "8px", marginBottom: "16px" }}
                />
              )}
              <h3 style={{ margin: "0 0 8px", fontSize: "20px" }}>{book.title}</h3>
              <p style={{ margin: "0 0 16px", color: "#94a3b8" }}>by {book.author}</p>
              <p>Current Rating: {book.averageRating.toFixed(1)} ({book.ratingsCount} ratings)</p>

              <div style={{ margin: "20px 0" }}>
                <button
                  onClick={() => handleEdit(book)}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    marginRight: "10px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(book._id, book.title)}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingBook && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
        }}>
          <div style={{ backgroundColor: "#111624ff", padding: "30px", borderRadius: "12px", maxWidth: "600px", maxHeight: "80vh", overflow: "auto" }}>
            <h2 style={{ color: "#f8fafc", marginBottom: "20px" }}>Edit Book</h2>
            <form onSubmit={handleUpdate}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>Title:</label>
                <input
                  type="text"
                  name="title"
                  value={editingBook.title}
                  onChange={handleInputChange}
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0f172a", color: "#e5e7eb" }}
                  required
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>Author:</label>
                <input
                  type="text"
                  name="author"
                  value={editingBook.author}
                  onChange={handleInputChange}
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0f172a", color: "#e5e7eb" }}
                  required
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>Genre:</label>
                <select
                  name="genre"
                  value={editingBook.genre}
                  onChange={handleInputChange}
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0f172a", color: "#e5e7eb" }}
                  required
                >
                  {validGenres.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>Description:</label>
                <textarea
                  name="description"
                  value={editingBook.description}
                  onChange={handleInputChange}
                  rows="4"
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0f172a", color: "#e5e7eb" }}
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>New Cover (optional):</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {editingBook.coverImage && (
                  <p style={{ color: "#94a3b8", fontSize: "14px" }}>Current cover: {editingBook.coverImage.split('/').pop()}</p>
                )}
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    cursor: "pointer",
                  }}
                >
                  Update Book
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "#6b7280",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminBookManager;