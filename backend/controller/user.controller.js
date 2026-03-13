// ============================================================
// controller/user.controller.js - Handles HTTP requests for Users
// ============================================================

const userService = require("../service/user.service");

// ---- HOD creates a Teacher account ----
const createTeacher = async (req, res) => {
  try {
    const newUser = await userService.createUser({ ...req.body, role: "Teacher" });
    res.status(201).json({ success: true, message: "Teacher account created successfully", data: newUser });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Principal creates an HOD account ----
const createHOD = async (req, res) => {
  try {
    const newUser = await userService.createUser({ ...req.body, role: "HOD" });
    res.status(201).json({ success: true, message: "HOD account created successfully", data: newUser });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Get all users ----
const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---- Get a single user by ID ----
const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// ---- Update a user by ID ----
const updateUser = async (req, res) => {
  try {
    const updatedUser = await userService.updateUser(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ---- Delete a user by ID ----
const deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// ---- Login user ----
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await userService.loginUser(email, password);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTeacher,
  createHOD,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
};