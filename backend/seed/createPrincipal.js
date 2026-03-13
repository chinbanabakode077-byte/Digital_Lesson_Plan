// ============================================================
// seed/createPrincipal.js
// Run this ONCE to create the Principal account
// Command: node seed/createPrincipal.js
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../model/user.model");
require("dotenv").config();

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://chinmay:root@digitallessonplan.f2sn20v.mongodb.net/digitallessonplan";

const createPrincipal = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Check if principal already exists
    const existing = await User.findOne({ role: "Principal" });
    if (existing) {
      console.log("⚠️  Principal already exists:", existing.email);
      process.exit(0);
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash("principal123", 10);

    // Create the principal user
    const principal = new User({
      firstName: "Admin",
      lastName: "Principal",
      email: "principal@school.com",
      password: hashedPassword,
      role: "Principal",
    });

    await principal.save();
    console.log("🎉 Principal created successfully!");
    console.log("   Email:    principal@school.com");
    console.log("   Password: principal123");
    console.log("   ⚠️  Please change the password after first login.");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating principal:", error.message);
    process.exit(1);
  }
};

createPrincipal();