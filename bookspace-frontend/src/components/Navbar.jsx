import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const token = localStorage.getItem("token");
  const payload = token ? JSON.parse(atob(token.split(".")[1])) : null;
  const isAdmin = payload?.role === "admin";

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // Extract search query from URL on page load (e.g., ?q=harry)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) setSearchQuery(q);
  }, [location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/");
    }
  };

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
            border: "0.5px solid #ffffffff",
            backgroundColor: open ? "#0e192bff" : "transparent",
            color: "#ffffffff",
            cursor: "pointer",
            transition: "background-color 0.2s ease",
            borderRadius: "8px",
          }}
        >
          Menu
        </button>

        {open && (
          <div
            style={{
              position: "absolute",
              top: "60px",
              left: "0",
              backgroundColor: "#111624ff",
              border: "2px solid #1e293b",
              borderRadius: "12px",
              padding: "10px",
              width: "220px",
              boxShadow: "10px 10px 30px rgba(0, 0, 0, 0.4)",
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
                  padding: "12px 16px",
                  borderRadius: "8px",
                  color: "#e5e7eb",
                  fontSize: "15px",
                  transition: "background-color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#1e293b")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* CENTER: LOGO + SEARCH BAR */}
      <div style={{ textAlign: "center" }}>
        <Link
          to="/"
          style={{
            fontSize: "26px",
            fontWeight: "700",
            letterSpacing: "0.5px",
            color: "#f8fafc",
            textShadow: "0 0 12px rgba(147, 197, 253, 0.25)",
            display: "block",
            marginBottom: "10px",
          }}
        >
          BookSpace
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{ maxWidth: "500px", margin: "0 auto" }}>
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Search books by title or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 40px 10px 16px",
                borderRadius: "999px",
                border: "1px solid #334155",
                backgroundColor: "#0f172a",
                color: "#e5e7eb",
                fontSize: "15px",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                position: "absolute",
                right: "6px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "18px",
                color: "#94a3b8",
              }}
            >
              🔍
            </button>
          </div>
        </form>
      </div>

      {/* RIGHT: AUTH + ADMIN LINKS */}
      <div style={{ textAlign: "right", display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap" }}>
        {!token ? (
          <>
            <Link
              to="/login"
              style={{
                padding: "6px 14px",
                borderRadius: "999px",
                border: "1px solid #334155",
                color: "#e5e7eb",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#1e293b")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
            >
              Login
            </Link>

            <Link
              to="/register"
              style={{
                padding: "6px 14px",
                borderRadius: "999px",
                backgroundColor: "#2563eb",
                color: "#f8fafc",
                fontWeight: "500",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "#2563eb")}
            >
              Register
            </Link>
          </>
        ) : (
          <>
            {isAdmin && (
              <Link
                to="/admin/manage"
                style={{
                  padding: "6px 14px",
                  borderRadius: "999px",
                  border: "1px solid #334155",
                  color: "#e5e7eb",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#1e293b")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                Manage Books
              </Link>
            )}
            <button
              onClick={handleLogout}
              style={{
                padding: "6px 14px",
                borderRadius: "999px",
                border: "1px solid #dc2626",
                backgroundColor: "transparent",
                color: "#ef4444",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#7f1d1d")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;