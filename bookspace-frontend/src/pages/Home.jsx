import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import BookList from "../components/BookList";
import BookSkeleton from "../components/BookSkeleton";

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

  const location = useLocation();
  const navigate = useNavigate();

  /* ---------- URL PARAMS ---------- */
  const params = new URLSearchParams(location.search);
  const searchQuery = params.get("preview") === "1" ? "" : params.get("q") || "";
  const selectedGenre = params.get("genre") || "All Genres";
  const sortBy = params.get("sort") || "newest";

  /* ---------- UPDATE URL ---------- */
  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(location.search);

    if (!value || value === "All Genres" || value === "newest") {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }

    navigate(`/?${newParams.toString()}`);
  };

  /* ---------- FETCH BOOKS (ONLY ON CONFIRMED SEARCH) ---------- */
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();

      if (searchQuery) query.set("search", searchQuery);
      if (selectedGenre !== "All Genres") query.set("genre", selectedGenre);

      const res = await axios.get(
        `http://localhost:5000/api/books?${query.toString()}`
      );

      let result = res.data.books || res.data;

      const sortMap = {
        newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        "title-asc": (a, b) => a.title.localeCompare(b.title),
        "title-desc": (a, b) => b.title.localeCompare(a.title),
        "rating-desc": (a, b) =>
          (b.averageRating || 0) - (a.averageRating || 0),
        "rating-asc": (a, b) =>
          (a.averageRating || 0) - (b.averageRating || 0),
      };

      result.sort(sortMap[sortBy]);
      setBooks(result);
    } catch (err) {
      console.error(err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedGenre, sortBy]);

  /* ---------- RUN FETCH ---------- */
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  return (
    <div style={{ padding: "40px 20px", minHeight: "80vh" }}>
      {/* SEARCH HEADER */}
      {searchQuery && (
        <h2 style={{ textAlign: "center", marginBottom: "20px", color: "#e5e7eb" }}>
          Search results for <strong>"{searchQuery}"</strong>
        </h2>
      )}

      {/* FILTER BAR */}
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
          backgroundColor: "#111624",
          borderRadius: "16px",
        }}
      >
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <label style={{ color: "#e5e7eb" }}>Genre:</label>
          <select
            value={selectedGenre}
            onChange={(e) => updateParam("genre", e.target.value)}
          >
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <label style={{ color: "#e5e7eb" }}>Sort:</label>
          <select
            value={sortBy}
            onChange={(e) => updateParam("sort", e.target.value)}
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BOOK GRID */}
      {loading ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "30px",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <BookSkeleton key={i} />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div style={{ textAlign: "center", color: "#94a3b8", padding: "80px" }}>
          No books found
        </div>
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

export default Home;
