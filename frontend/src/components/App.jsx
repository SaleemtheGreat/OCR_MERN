import React, { useState, useEffect } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [documents, setDocuments] = useState([]);

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const result = await response.json();
      setMessage(result.message);
      fetchDocuments(); // refresh list after upload
    } catch (err) {
      console.error("❌ Upload failed:", err);
      setMessage("Upload failed. Please check backend connection.");
    }
  };

  const fetchDocuments = async (query = "") => {
    try {
      const res = await fetch(
        `http://localhost:5000/search?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("❌ Failed to fetch documents:", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleSearch = () => {
    fetchDocuments(searchQuery);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>📄 OCR Document Search System</h2>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ marginRight: "10px" }}
        />
        <button onClick={handleUpload}>Upload</button>
      </div>

      <p>{message}</p>

      <div style={{ marginTop: "30px" }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Search documents..."
          style={{ padding: "5px", width: "250px" }}
        />
        <button onClick={handleSearch} style={{ marginLeft: "8px" }}>
          Search
        </button>
      </div>

      <div style={{ marginTop: "40px", textAlign: "left", width: "50%", margin: "auto" }}>
        <h3>🗂️ Uploaded Documents</h3>
        {documents.length === 0 ? (
          <p>No documents found.</p>
        ) : (
          documents.map((doc, index) => (
            <div
              key={index}
              style={{
                border: "1px solid #ccc",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "8px",
              }}
            >
              <strong>{doc.filename}</strong>
              <p style={{ fontSize: "14px", color: "#555" }}>
                {doc.text?.substring(0, 100)}...
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
