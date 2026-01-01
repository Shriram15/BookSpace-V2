import { useState, useEffect } from "react";
import axios from "axios";
import BookList from "../components/BookList";

const ToRead = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchShelf = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/shelves/to-read", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Filter out null/undefined books to prevent errors
      const validBooks = (res.data || []).filter(book => book && book._id);
      setBooks(validBooks);
    } catch (err) {
      console.error("Error fetching To Read shelf:", err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShelf();
  }, []);

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      <h1
        style={{
          textAlign: "center",
          marginBottom: "40px",
          color: "#f8fafc",
          fontSize: "32px",
        }}
      >
        📖 To Read Shelf
      </h1>

      {loading ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading your shelf...</p>
      ) : books.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "18px" }}>
          Your To Read shelf is empty. Add some books!
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "30px",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {books.map((book) => (
            <BookList key={book._id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ToRead;