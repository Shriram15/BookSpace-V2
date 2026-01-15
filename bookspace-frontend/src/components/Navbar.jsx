import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

function Navbar() {
  const token = localStorage.getItem("token");
  const payload = token ? JSON.parse(atob(token.split(".")[1])) : null;
  const isAdmin = payload?.role === "admin";

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  /* Sync search from URL */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get("q") || "");
  }, [location.search]);

  /* Fetch suggestions */
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/books?search=${encodeURIComponent(
            searchQuery
          )}&limit=5`
        );
        setSuggestions(res.data.books || res.data);
        setShowSuggestions(true);
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav
      style={{
        backgroundColor: "#020617",
        padding: "14px 24px",
        borderBottom: "1px solid #1e293b",
        display: "grid",
        gridTemplateColumns: "1fr 2fr 1fr",
        alignItems: "center",
        gap: "20px",
      }}
    >
      {/* LEFT: MENU */}
      <div style={{ position: "relative" }}>
        <button
          onClick={() => setOpen(!open)}
          style={{
            fontSize: "22px",
            width: "85px",
            height: "45px",
            border: "0.5px solid #fff",
            backgroundColor: open ? "#0e192b" : "transparent",
            color: "#fff",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Menu
        </button>

        {open && (
          <div
            style={{
              position: "absolute",
              top: "60px",
              left: 0,
              backgroundColor: "#111624",
              border: "2px solid #1e293b",
              borderRadius: "12px",
              width: "220px",
              padding: "10px",
              zIndex: 1000,
            }}
          >
            {[
              { label: "📖 To Read Shelf", path: "/to-read" },
              { label: "✅ Done Reading", path: "/done-reading" },
              { label: "💡 Recommendations", path: "/recommendations" },
              { label: "💬 All Comments", path: "/comments" },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                style={{
                  display: "block",
                  padding: "10px 14px",
                  color: "#e5e7eb",
                  borderRadius: "8px",
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* CENTER: LOGO + SEARCH */}
      <div style={{ textAlign: "center" }}>
        <Link
          to="/"
          style={{
            fontSize: "26px",
            fontWeight: 700,
            color: "#f8fafc",
            display: "block",
            marginBottom: "10px",
          }}
        >
          BookSpace
        </Link>

        {/* SEARCH CONTAINER */}
        <div
          style={{
            maxWidth: "500px",
            margin: "0 auto",
            position: "relative",
          }}
        >
          <input
            type="text"
            value={searchQuery}
            placeholder="Search books..."
            onChange={(e) => {
              const value = e.target.value;
              setSearchQuery(value);

              const params = new URLSearchParams(location.search);
              if (value.trim()) {
                params.set("q", value.trim());
                params.set("preview", "1");
              } else {
                params.delete("q");
                params.delete("preview");
              }
              navigate(`/?${params.toString()}`, { replace: true });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();

                const params = new URLSearchParams(location.search);
                params.delete("preview"); // 🔥 THIS IS THE COMMIT

                navigate(`/?${params.toString()}`);
                setShowSuggestions(false);
              }
            }}

            style={{
              width: "100%",
              padding: "10px 16px",
              borderRadius: "999px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#e5e7eb",
            }}
          />

          {/* DROPDOWN */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "110%",
                left: 0,
                right: 0,
                backgroundColor: "#020617",
                border: "1px solid #1e293b",
                borderRadius: "12px",
                zIndex: 1000,
              }}
            >
              {suggestions.map((book) => (
                <div
                  key={book._id}
                  onClick={() => {
                    navigate(`/books/${book._id}`);
                    setShowSuggestions(false);
                  }}
                  style={{
                    padding: "10px 14px",
                    cursor: "pointer",
                    borderBottom: "1px solid #1e293b",
                  }}
                >
                  {book.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: AUTH */}
      <div style={{ textAlign: "right" }}>
        {!token ? (
          <Link to="/login" style={{ color: "#e5e7eb" }}>
            Login
          </Link>
        ) : (
          <>
            {isAdmin && (
              <Link to="/admin/manage" style={{ marginRight: "12px" }}>
                Manage
              </Link>
            )}
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
