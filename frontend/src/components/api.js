import axios from "axios";

// ✅ Point frontend to backend URL (same machine)
export const API_BASE = "http://localhost:5000";


export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await axios.post(`${API_BASE}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Upload error:", err);
    throw err;
  }
}

export async function getDocuments() {
  try {
    const res = await axios.get(`${API_BASE}/documents`);
    return res.data;
  } catch (err) {
    console.error("❌ Fetch error:", err);
    throw err;
  }
}
