import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import BookDetails from "./pages/BookDetails";
import Navbar from "./components/Navbar";
import Register from "./pages/Register";
import UploadBook from "./pages/UploadBook";
import ToRead from "./pages/ToRead";
import DoneReading from "./pages/DoneReading";
import AllComments from "./pages/AllComments";
import AdminRoute from "./components/AdminRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminBookManager from "./pages/AdminBookManager";
import Recommendations from "./pages/Recommendations";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/comments" element={<AllComments />} />

        {/* Protected User Routes - Require Login */}
        <Route
          path="/to-read"
          element={
            <ProtectedRoute>
              <ToRead />
            </ProtectedRoute>
          }
        />
        <Route
          path="/done-reading"
          element={
            <ProtectedRoute>
              <DoneReading />
            </ProtectedRoute>
          }
        />

        {/* Recommendations - Protected */}
        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <Recommendations />
            </ProtectedRoute>
          }
        />

        {/* Admin Only Routes */}
        <Route
          path="/admin/upload"
          element={
            <AdminRoute>
              <UploadBook />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/manage"
          element={
            <AdminRoute>
              <AdminBookManager />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;