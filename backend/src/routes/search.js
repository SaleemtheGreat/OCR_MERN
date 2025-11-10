import express from "express";
import fs from "fs";
import pkg from "pdf-parse"; // ✅ fixed import for CommonJS
import mongoose from "mongoose";

const pdf = pkg;
const router = express.Router();

// MongoDB Schema
const documentSchema = new mongoose.Schema({
  filename: String,
  text: String,
});

const Document = mongoose.model("Document", documentSchema);

// 🟢 POST /search (for querying documents)
router.post("/", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required" });

    const results = await Document.find({
      text: { $regex: query, $options: "i" },
    });

    res.json(results);
  } catch (err) {
    console.error("❌ Search error:", err);
    res.status(500).json({ error: "Search failed" });
  }
});

// 🟢 Function to extract text and store in DB after upload
export const extractAndStoreText = async (filePath, filename) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);

    const text = data.text;
    const newDoc = new Document({ filename, text });
    await newDoc.save();

    console.log(`✅ Stored text for ${filename}`);
  } catch (err) {
    console.error("❌ Text extraction failed:", err);
  }
};

export default router;
