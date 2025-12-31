import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import BookList from "../components/BookList";

const genres = [
  "All Genres",
  "Fiction",
  "Non-Fiction",
  "Fantasy",
  "Sci-Fi",
  "Mystery",
  "Romance",
  "Thriller",
  "Horror",
  "Biography",
  "Self-Help",
  "History",
  "Poetry",
  "Young Adult",
  "Children",
];

const sortOptions = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Title A-Z", value: "title-asc" },
  { label: "Title Z-A", value: "title-desc" },
  { label: "Highest Rated", value: "rating-desc" },
  { label: "Lowest Rated", value: "rating-asc" },
];

const Home = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState("All Genres");
  const [sortBy, setSortBy] = useState("newest");

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get("q") || "";

  const fetchBooks = async () => {
    setLoading(true);
    try {
      let url = "http://localhost:5000/api/books";
      const params = new URLSearchParams();

      if (searchQuery) params.append("search", searchQuery);
      if (selectedGenre && selectedGenre !== "All Genres") {
        params.append("genre", selectedGenre);
      }

      if (params.toString()) url += `?${params.toString()}`;

      const res = await axios.get(url);
      let filteredBooks = res.data.books || res.data;

      // Client-side sorting
      if (sortBy === "newest") {
        filteredBooks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortBy === "oldest") {
        filteredBooks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      } else if (sortBy === "title-asc") {
        filteredBooks.sort((a, b) => a.title.localeCompare(b.title));
      } else if (sortBy === "title-desc") {
        filteredBooks.sort((a, b) => b.title.localeCompare(a.title));
      } else if (sortBy === "rating-desc") {
        filteredBooks.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      } else if (sortBy === "rating-asc") {
        filteredBooks.sort((a, b) => (a.averageRating || 0) - (b.averageRating || 0));
      }

      setBooks(filteredBooks);
    } catch (err) {
      console.error(err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [searchQuery, selectedGenre, sortBy]);

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      {/* Search Results Header */}
      {searchQuery && (
        <h2 style={{ textAlign: "center", marginBottom: "20px", color: "#e5e7eb" }}>
          Search results for: <strong>"{searchQuery}"</strong>
        </h2>
      )}

      {/* Filters Bar */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto 40px",
          display: "flex",
          flexWrap: "wrap",
          gap: "20px",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
          backgroundColor: "#111624ff",
          borderRadius: "16px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <label style={{ color: "#e5e7eb", fontSize: "16px", fontWeight: "500" }}>
            Genre:
          </label>
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
              fontSize: "15px",
              cursor: "pointer",
            }}
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <label style={{ color: "#e5e7eb", fontSize: "16px", fontWeight: "500" }}>
            Sort by:
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
              fontSize: "15px",
              cursor: "pointer",
            }}
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ color: "#94a3b8", fontSize: "16px" }}>
          {books.length} book{books.length !== 1 ? "s" : ""} found
        </div>
      </div>

      {/* Book Grid with Skeleton Loading */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "30px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {loading
          ? // Skeleton cards while loading
            [...Array(8)].map((_, i) => (
              <div
                key={`skeleton-${i}`}
                style={{
                  backgroundColor: "#1e293b",
                  borderRadius: "12px",
                  height: "380px",
                  boxShadow: "0 6px 16px rgba(0, 0, 0, 0.4)",
                  animation: "pulse 1.8s ease-in-out infinite",
                }}
              />
            ))
          : books.length === 0
          ? // Empty state (centered across grid)
            <div
              style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                padding: "80px 20px",
                color: "#94a3b8",
              }}
            >
              <p style={{ fontSize: "24px", marginBottom: "20px" }}>
                {searchQuery || selectedGenre !== "All Genres"
                  ? "No books match your filters"
                  : "No books in the library yet"}
              </p>
              <p>Ask an admin to upload some!</p>
            </div>
          : // Real books
            books.map((book) => <BookList key={book._id} book={book} />)}
      </div>
    </div>
  );
};

// Add pulse animation globally (in index.css or App.css)
const style = document.createElement("style");
style.textContent = `
  @keyframes pulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
  }
`;
document.head.appendChild(style);

export default Home;
