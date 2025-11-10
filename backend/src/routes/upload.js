import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { createRequire } from "module"; // 👈 Important line
const require = createRequire(import.meta.url); // 👈 Allows require() in ESM
const pdf = require("pdf-parse"); // 👈 Use require safely

const router = express.Router();

// 🟢 Mongo Schema
const DocumentSchema = new mongoose.Schema({
  filename: String,
  text: String,
});
const Document = mongoose.model("Document", DocumentSchema);

// 🟢 Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "./uploads";
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

// 🟢 POST /upload
router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = path.resolve(req.file.path);
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(dataBuffer); // ✅ Works now

    const newDoc = new Document({
      filename: req.file.filename,
      text: pdfData.text,
    });
    await newDoc.save();

    res.json({
      message: "✅ File uploaded & indexed successfully",
      filename: req.file.filename,
    });
  } catch (err) {
    console.error("❌ Upload error:", err);
    res.status(500).json({ error: "File upload failed" });
  }
});

export default router;
