import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import partyRoutes from "./routes/partyRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
// import { connectDB } from "./config/db.js";

dotenv.config();

const app = express();

// Connect Database
// connectDB();

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

// Routes
app.use("/api/party", partyRoutes);
app.use("/api/election", electionRoutes);
app.use("/uploads", express.static("uploads"));

// Health check
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});