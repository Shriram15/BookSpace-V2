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
      setBooks(res.data);
    } catch (err) {
      console.error(err);
      setBooks([]);
    }
    setLoading(false);
  };

  const removeFromShelf = async (bookId) => {
  if (!window.confirm("Remove this book from your shelf?")) return;

  const token = localStorage.getItem("token");

  try {
    // Call backend to permanently remove
    await axios.delete(`http://localhost:5000/api/shelves/${bookId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Remove from local state for instant UI update
    setBooks(books.filter((b) => b._id !== bookId));
  } catch (err) {
    console.error(err);
    alert("Failed to remove book. Please try again.");
    // Optionally refetch on error
    fetchShelf();
  }
};
  

  useEffect(() => {
    fetchShelf();
  }, []);

  return (
    <div style={{ padding: "40px 20px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "40px", color: "#f8fafc" }}>
        📖 My To Read Shelf
      </h1>

      {loading ? <p style={{ textAlign: "center" }}>Loading...</p> :
       books.length === 0 ? <p style={{ textAlign: "center", color: "#94a3b8" }}>Your To Read shelf is empty</p> :
       <div style={{
         display: "grid",
         gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
         gap: "30px",
         maxWidth: "1200px",
         margin: "0 auto",
       }}>
         {books.map((book) => (
            <BookList key={book._id} book={book} />
          ))}
       </div>
      }
    </div>
  );
};

export default ToRead;