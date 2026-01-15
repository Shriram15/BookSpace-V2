import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Routes
import userRoutes from "./routes/userRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import shelfRoutes from "./routes/shelfRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());

/* ---------------- SERVE UPLOADS ---------------- */
app.use("/uploads", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
}, express.static(path.join(__dirname, "uploads")));

app.use(
  "/pdfjs",
  express.static(path.join(__dirname, "public"))
);


/* ---------------- SERVE PDF.JS VIEWER ---------------- */
app.use(
  "/pdfjs",
  express.static(path.join(__dirname, "public"))
);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "BookSpace API is running!" });
});

// Connect DB
const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected");
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.use("/api/users", userRoutes);
  app.use("/api/books", bookRoutes);
  app.use("/api/comments", commentRoutes);
  app.use("/api/shelves", shelfRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
