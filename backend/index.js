// ============================================================
// index.js - Main entry point for Digital Lesson Plans Backend
// ============================================================

const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

const cors = require("cors");

// Load environment variables from .env file
dotenv.config();

// Import routes
const userRoutes = require("./routes/user.routes");
const lessonPlanRoutes = require("./routes/lessonPlan.routes");

// Create Express app
const app = express();

// ---- Middleware ----
app.use(cors());
app.use(express.json()); // Parse incoming JSON requests

// ---- Routes ----
app.use("/api/users", userRoutes);               // All user-related routes
app.use("/api/lesson-plans", lessonPlanRoutes);  // All lesson plan routes

// ---- Root Route (Health Check) ----
app.get("/", (req, res) => {
  res.send("Digital Lesson Plans API is running!");
});

// ---- MongoDB Connection ----
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://chinmay:root@digitallessonplan.f2sn20v.mongodb.net/digitallessonplan";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB successfully");

    // Start the server only after DB connection is successful
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // Stop the app if DB fails
  });