import { useState } from "react";
import axios from "axios";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await axios.post("http://localhost:5000/api/users/register", {
        username,
        email,
        password,
      });

      window.location.href = "/login";
    } catch (err) {
      setError("Registration failed. Try a different email.");
    }
  };

  return (
    <div
      className="fade-in"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "#020617",
          padding: "32px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "400px",
          border: "1px solid #1e293b",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "24px" }}>
          Create an account
        </h2>

        {error && (
          <p style={{ color: "#f87171", textAlign: "center" }}>{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input
            placeholder="yourname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <label style={{ marginTop: "16px", display: "block" }}>
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label style={{ marginTop: "16px", display: "block" }}>
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "24px",
              padding: "10px",
            }}
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;
