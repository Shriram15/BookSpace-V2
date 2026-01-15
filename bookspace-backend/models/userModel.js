import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema({
  page: {
    type: Number,
    required: true,
    min: 1,
  },
  note: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const shelfSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
    required: true,
  },
  status: {
    type: String,
    enum: ["to-read", "done"],
    required: true,
  },
  lastPage: {
    type: Number,
    default: 1,
    min: 1,
  },
  totalPages: {
    type: Number,
    min: 1,
  },
  bookmarks: {
    type: [bookmarkSchema],
    default: [],
  },
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  shelves: {
    type: [shelfSchema],
    default: [],
  },
});

const User = mongoose.model("User", userSchema);

export default User;
