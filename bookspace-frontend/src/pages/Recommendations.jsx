import { useState, useEffect } from "react";
import axios from "axios";
import BookList from "../components/BookList";

const Recommendations = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/shelves/recommendations", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBooks(res.data.books || []);
      } catch (err) {
        console.error(err);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) return <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading recommendations...</p>;

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      <h1 style={{ textAlign: "center", color: "#f8fafc", marginBottom: "20px" }}>
        📚 Recommendations for You
      </h1>
      <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: "40px" }}>
        Based on your To Read and Done Reading shelves
      </p>

      {books.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          No recommendations yet. Add books to your shelves to get suggestions!
        </p>
      ) : (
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
      )}
    </div>
  );
};

export default Recommendations;