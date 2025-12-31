import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Document, Page, pdfjs } from "react-pdf";
import pdfWorker from "pdfjs-dist/build/pdf.worker.entry";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;


pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;


// Fixed worker URL - stable and reliable
const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfError, setPdfError] = useState("");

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

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPdfError("");
  };

  const onDocumentLoadError = (err) => {
    console.error("PDF load error:", err);
    setPdfError("Unable to display PDF in reader. Use download button.");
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
          {rating.toFixed(1)} ({book?.ratingsCount || 0} ratings)
        </span>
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

  const tagColor = book?.genre ? genreColors[book.genre] || "#64748b" : "#64748b";

  if (loading) {
    return (
      <div style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#94a3b8",
        fontSize: "20px",
      }}>
        Loading book details...
      </div>
    );
  }

  if (error || !book) {
    return (
      <div style={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        textAlign: "center",
      }}>
        <h2 style={{ fontSize: "42px", color: "#f87171", marginBottom: "24px" }}>
          Oops! Book Not Found
        </h2>
        <p style={{ fontSize: "20px", color: "#94a3b8", marginBottom: "40px" }}>
          This book may have been removed from the library.
        </p>
        <Link
          to="/"
          style={{
            padding: "16px 36px",
            backgroundColor: "#2563eb",
            color: "#f8fafc",
            borderRadius: "16px",
            fontSize: "18px",
            fontWeight: "600",
            textDecoration: "none",
          }}
        >
          ← Back to Home
        </Link>
      </div>
    );
  }

  // PDF URL
  const pdfUrl = `http://localhost:5000${book.pdfUrl}`;

  return (
    <div style={{ padding: "40px 20px", maxWidth: "1400px", margin: "0 auto" }}>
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

      <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: "60px", marginTop: "20px" }}>
        {/* Left: Cover + Info */}
        <div>
          {book.coverImage ? (
            <img
              src={`http://localhost:5000${book.coverImage}`}
              alt={book.title}
              style={{
                width: "100%",
                maxWidth: "400px",
                borderRadius: "20px",
                boxShadow: "0 25px 50px rgba(0, 0, 0, 0.7)",
                marginBottom: "40px",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                maxWidth: "400px",
                height: "600px",
                backgroundColor: "#1e293b",
                borderRadius: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b",
                fontSize: "26px",
                marginBottom: "40px",
              }}
            >
              No cover available
            </div>
          )}

          <h1 style={{ fontSize: "42px", color: "#f8fafc", margin: "0 0 16px" }}>
            {book.title}
          </h1>

          <p style={{ fontSize: "24px", color: "#94a3b8", marginBottom: "20px" }}>
            by {book.author}
          </p>

          {book.genre && (
            <div
              style={{
                display: "inline-block",
                padding: "10px 24px",
                backgroundColor: tagColor + "33",
                color: tagColor,
                border: `2px solid ${tagColor}`,
                borderRadius: "999px",
                fontSize: "18px",
                fontWeight: "600",
                marginBottom: "30px",
              }}
            >
              {book.genre}
            </div>
          )}

          <div style={{ marginBottom: "30px" }}>
            {renderStars(book.averageRating)}
          </div>

          {book.description ? (
            <p style={{ fontSize: "18px", lineHeight: "1.8", color: "#e5e7eb" }}>
              {book.description}
            </p>
          ) : (
            <p style={{ color: "#64748b", fontStyle: "italic" }}>
              No description available.
            </p>
          )}
        </div>

        {/* Right: PDF Reader */}
        <div style={{
          backgroundColor: "#0f172a",
          borderRadius: "20px",
          padding: "30px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
          maxHeight: "90vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}>
          <h2 style={{ color: "#f8fafc", marginBottom: "20px", textAlign: "center" }}>
            Reading: {book.title}
          </h2>

          <div style={{ flex: 1, overflow: "auto", backgroundColor: "#1e293b", borderRadius: "12px" }}>
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={
                <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8", fontSize: "18px" }}>
                  Loading PDF...
                </div>
              }
            >
              <Page
                pageNumber={pageNumber}
                width={Math.min(window.innerWidth - 500, 800)}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>
          </div>

          {/* Page Navigation */}
          {numPages && (
            <div style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "20px",
              color: "#e5e7eb",
              fontSize: "16px",
            }}>
              <button
                onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
                disabled={pageNumber <= 1}
                style={{
                  padding: "10px 20px",
                  backgroundColor: pageNumber <= 1 ? "#334155" : "#2563eb",
                  color: "#f8fafc",
                  border: "none",
                  borderRadius: "12px",
                  cursor: pageNumber <= 1 ? "not-allowed" : "pointer",
                }}
              >
                Previous
              </button>

              <span>Page {pageNumber} of {numPages}</span>

              <button
                onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))}
                disabled={pageNumber >= numPages}
                style={{
                  padding: "10px 20px",
                  backgroundColor: pageNumber >= numPages ? "#334155" : "#2563eb",
                  color: "#f8fafc",
                  border: "none",
                  borderRadius: "12px",
                  cursor: pageNumber >= numPages ? "not-allowed" : "pointer",
                }}
              >
                Next
              </button>
            </div>
          )}

          {/* Fallback Message + Download */}
          {pdfError && (
            <div style={{ textAlign: "center", padding: "40px", color: "#f87171" }}>
              <p style={{ fontSize: "18px", marginBottom: "20px" }}>{pdfError}</p>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "14px 32px",
                  backgroundColor: "#2563eb",
                  color: "#f8fafc",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontWeight: "600",
                  fontSize: "16px",
                }}
              >
                Download PDF
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookDetails;