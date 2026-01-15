import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import BookList from "../components/BookList";

const BookDetails = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [book, setBook] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkInput, setBookmarkInput] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0); // ✅ FIX
  const [iframeKey, setIframeKey] = useState(Date.now());
  const [loading, setLoading] = useState(true);


  /* ---------- FETCH BOOK + COMMENTS + SHELF ---------- */
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [bookRes, commentsRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/books/${id}`),
          axios.get(`http://localhost:5000/api/comments/${id}`)
        ]);

        setBook(bookRes.data);
        setComments(commentsRes.data || []);

        if (bookRes.data.genre) {
          const simRes = await axios.get(
            `http://localhost:5000/api/books?genre=${bookRes.data.genre}&limit=6`
          );
          setSimilarBooks(
            (simRes.data.books || simRes.data).filter(b => b._id !== id)
          );
        }

        if (token) {
          const shelfRes = await axios.get(
            `http://localhost:5000/api/shelves`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const shelfItem =
            shelfRes.data["to-read"]?.find(b => b._id === id) ||
            shelfRes.data["done"]?.find(b => b._id === id);

          if (shelfItem) {
            setBookmarks(shelfItem.bookmarks || []);
            setCurrentPage(shelfItem.lastPage || 1);
            setTotalPages(shelfItem.totalPages || 0);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [id, token]);

  /* ---------- RECEIVE PAGE INFO FROM PDF VIEWER ---------- */
  useEffect(() => {
    const handler = async (event) => {
      if (event.data?.type !== "PDF_PAGE_CHANGE") return;

      const { page, total } = event.data;

      setCurrentPage(page);
      setTotalPages(total);

      if (!token) return;

      await axios.patch(
        `http://localhost:5000/api/shelves/${id}/page`,
        { page, totalPages: total },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [id, token]);

  /* ---------- BOOKMARKS ---------- */
  const addBookmark = async () => {
    const page = Number(bookmarkInput);
    if (!page || page < 1) return alert("Enter valid page");

    try {
      // Add bookmark
      await axios.post(
        `http://localhost:5000/api/shelves/${id}/bookmark`,
        { page },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 🔥 UPDATE LAST PAGE (THIS WAS MISSING)
      await axios.patch(
        `http://localhost:5000/api/shelves/${id}/page`,
        { page },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update UI state
      setBookmarks(prev =>
        prev.some(b => b.page === page) ? prev : [...prev, { page }]
      );

      setCurrentPage(page);      // 🔥 update progress source
      setIframeKey(Date.now());  // reload viewer
      setBookmarkInput("");

    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to add bookmark");
    }
  };



  const removeBookmark = async (page) => {
    await axios.delete(
      `http://localhost:5000/api/shelves/${id}/bookmark/${page}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setBookmarks(prev => prev.filter(b => b.page !== page));
  };

  /* ---------- COMMENTS ---------- */
  const handleComment = async () => {
    if (!newComment.trim()) return;
    if (!token) return alert("Login required");

    await axios.post(
      `http://localhost:5000/api/comments/${id}`,
      { text: newComment },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const res = await axios.get(`http://localhost:5000/api/comments/${id}`);
    setComments(res.data);
    setNewComment("");
  };

  if (loading) return <div style={{ padding: "80px" }}>Loading…</div>;
  if (!book) return <div style={{ padding: "80px" }}>Book not found</div>;

  const progress =
    totalPages > 0
      ? Math.round((currentPage / totalPages) * 100)
      : 0;

  const viewerUrl = `http://localhost:5000/pdfjs/web/viewer.html?file=${encodeURIComponent(
    `http://localhost:5000${book.pdfUrl}`
  )}#page=${currentPage}`;

  return (
    <div style={{ padding: "40px", maxWidth: "1600px", margin: "20px" }}>
      <Link to="/">← Back</Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: "40px" }}>
        {/* LEFT */}
        <div>
          <h1>{book.title}</h1>
          <p>by {book.author}</p>
          <p>{book.description}</p>

          <h3>Reading Progress</h3>
          <p><strong>{progress}% completed</strong></p>

          <h3>Bookmarks</h3>
          <input
            type="number"
            placeholder="Page number"
            value={bookmarkInput}
            onChange={e => setBookmarkInput(e.target.value)}
          />
          <button onClick={addBookmark}>Add Bookmark</button>

          {bookmarks.map(b => (
            <div key={b.page}>
              <button
                onClick={() => {
                  setCurrentPage(b.page);
                  setIframeKey(Date.now());
                }}
              >
                📍 Page {b.page}
              </button>
              <button onClick={() => removeBookmark(b.page)}>❌</button>
            </div>
          ))}
        </div>

        {/* PDF */}
        <div style={{ height: "80vh" }}>
          <iframe
            key={iframeKey}
            src={viewerUrl}
            title="PDF Reader"
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </div>
      </div>

      {/* COMMENTS BELOW PDF */}
      <div style={{ marginTop: "50px" }}>
        <h2>Comments</h2>

        <textarea
          value={newComment}
          onChange={e => setNewComment(e.target.value)}
          placeholder="Write a comment…"
          style={{ width: "100%", minHeight: "100px" }}
        />
        <button onClick={handleComment}>Post</button>

        {comments.map(c => (
          <div key={c._id} style={{ marginTop: "20px" }}>
            <strong>{c.userId?.username || "User"}</strong>
            <p>{c.text}</p>
          </div>
        ))}
      </div>

      {/* SIMILAR BOOKS */}
      {similarBooks.length > 0 && (
        <>
          <h2 style={{ marginTop: "60px" }}>Similar Books</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,220px)", gap: "20px" }}>
            {similarBooks.map(b => <BookList key={b._id} book={b} />)}
          </div>
        </>
      )}
    </div>
  );
};

export default BookDetails;
