import mongoose from "mongoose";

const DocumentSchema = new mongoose.Schema({
  filename: String,
  text: String,
  uploadedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Document || mongoose.model("Document", DocumentSchema);
