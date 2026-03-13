// ============================================================
// routes/user.routes.js - API routes for User
// ============================================================

const express = require("express");
const router = express.Router();
const userController = require("../controller/user.controller");
const { verifyToken, allowRoles } = require("../middleware/auth.middleware");

// ---- Public Routes (no token needed) ----
router.post("/login", userController.loginUser);              // POST /api/users/login

// ---- HOD creates Teacher accounts ----
router.post(
  "/create-teacher",
  verifyToken,
  allowRoles("HOD"),
  userController.createTeacher
);

// ---- Principal creates HOD accounts ----
router.post(
  "/create-hod",
  verifyToken,
  allowRoles("Principal"),
  userController.createHOD
);

// ---- Get all users (HOD and Principal) ----
router.get("/", verifyToken, allowRoles("HOD", "Principal"), userController.getAllUsers);

// ---- Get single user by ID ----
router.get("/:id", verifyToken, allowRoles("HOD", "Principal"), userController.getUserById);

// ---- Update user ----
router.put("/:id", verifyToken, allowRoles("HOD", "Principal"), userController.updateUser);

// ---- Delete user ----
router.delete("/:id", verifyToken, allowRoles("Principal"), userController.deleteUser);

module.exports = router;
