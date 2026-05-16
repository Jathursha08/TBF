import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import connectDB from "./config/db.js";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import tripRoutes from "./routes/trips.js";
import requestRoutes from "./routes/requests.js";
import messageRoutes from "./routes/messages.js";

import dotenv from "dotenv";
dotenv.config();
console.log("JWT_SECRET loaded:", process.env.JWT_SECRET);

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(bodyParser.json({ limit: "12mb" }));

app.get("/", (req, res) => {
  res.send("Welcome to TBF-US API");
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/trips", tripRoutes);
app.use("/requests", requestRoutes);
app.use("/messages", messageRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
