import { useState } from "react";
import axios from "axios";

const validGenres = [
  "Fiction", "Non-Fiction", "Fantasy", "Sci-Fi", "Mystery",
  "Romance", "Thriller", "Horror", "Biography", "Self-Help",
  "History", "Poetry", "Young Adult", "Children", "Other"
];

const UploadBook = () => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [pdf, setPdf] = useState(null);
  const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !author || !genre || !pdf) {
      setMessage("Title, author, genre, and PDF are required");
      return;
    }

    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("author", author);
    formData.append("description", description);
    formData.append("genre", genre);
    formData.append("pdf", pdf);
    if (cover) formData.append("cover", cover);

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/books/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("✅ Book uploaded successfully!");
      // Reset form
      setTitle("");
      setAuthor("");
      setDescription("");
      setGenre("");
      setPdf(null);
      setCover(null);
    } catch (err) {
      setMessage(err.response?.data?.error || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px 20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ textAlign: "center", color: "#f8fafc", marginBottom: "40px" }}>
        Upload New Book
      </h1>

      {message && (
        <p style={{
          textAlign: "center",
          padding: "16px",
          backgroundColor: message.includes("✅") ? "#166534" : "#7f1d1d",
          color: message.includes("✅") ? "#86efac" : "#fca5a5",
          borderRadius: "12px",
          marginBottom: "30px",
        }}>
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            Title <span style={{ color: "#f87171" }}>*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            Author <span style={{ color: "#f87171" }}>*</span>
          </label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            Genre <span style={{ color: "#f87171" }}>*</span>
          </label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
            }}
          >
            <option value="">Select a genre</option>
            {validGenres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
              resize: "vertical",
            }}
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            PDF File <span style={{ color: "#f87171" }}>*</span>
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setPdf(e.target.files[0])}
            required
          />
        </div>

        <div style={{ marginBottom: "32px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#e5e7eb" }}>
            Cover Image (optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCover(e.target.files[0])}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "16px",
            backgroundColor: loading ? "#334155" : "#2563eb",
            color: "#f8fafc",
            border: "none",
            borderRadius: "16px",
            fontSize: "18px",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Uploading..." : "Upload Book"}
        </button>
      </form>
    </div>
  );
};

export default UploadBook;