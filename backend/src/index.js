import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "socket.io";
import http from "http";

import uploadRoute from "./routes/upload.js";
import searchRoute from "./routes/search.js";
import { connectDB, setIO } from "../indexHelper.js";

const PORT = 5000;

async function start() {
  await connectDB();

  const app = express();
  app.use(cors({ origin: "*" }));
  app.use(express.json());

  app.use("/upload", uploadRoute);
  app.use("/search", searchRoute);
  app.use("/uploads", express.static("./uploads"));

  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: "*" } });
  setIO(io);

  server.listen(PORT, () =>
    console.log(`✅ Backend server running on http://localhost:${PORT}`)
  );
}

start().catch((err) => {
  console.error("❌ Error starting backend:", err);
});
