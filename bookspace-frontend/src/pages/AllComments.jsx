import { useEffect, useState } from "react";
import axios from "axios";

function AllComments() {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/comments").then((res) => {
      setComments(res.data);
    });
  }, []);

  return (
    <div className="fade-in" style={{ maxWidth: "900px", margin: "40px auto" }}>
      <h2>💬 All Comments</h2>
      {comments.map((c) => (
        <div key={c._id}>
          <strong>{c.userId.username}</strong>: {c.text}
        </div>
      ))}
    </div>
  );
}

export default AllComments;
