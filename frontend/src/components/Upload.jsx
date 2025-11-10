import React, { useState } from "react";

export default function Upload() {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      alert("✅ File uploaded successfully!");
      console.log(data);
    } catch (err) {
      console.error("❌ Upload failed:", err);
      alert("Upload failed. Please check backend connection.");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>📄 OCR Document Uploader</h2>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleUpload}>Upload</button>
    </div>
  );
}
