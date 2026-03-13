// ============================================================
// service/user.service.js - Business logic for User operations
// ============================================================

const User = require("../model/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// ---- Create a new user ----
const createUser = async (userData) => {
    console.log("Received data:", userData);
  const { firstName, lastName, email, password, role } = userData;

  // Check if user already exists with the same email
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  // Hash the password before saving (saltRounds = 10)
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create and save the new user
  const newUser = new User({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    role,
  });

  const savedUser = await newUser.save();
  return savedUser;
};

// ---- Get all users ----
const getAllUsers = async () => {
  // Exclude password from the result for security
  const users = await User.find().select("-password");
  return users;
};

// ---- Get a single user by ID ----
const getUserById = async (id) => {
  const user = await User.findById(id).select("-password");
  if (!user) {
    throw new Error("User not found");
  }
  return user;
};

// ---- Update user by ID ----
const updateUser = async (id, updateData) => {
  // If user is trying to update password, hash it first
  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true, // return the updated document
    runValidators: true, // run schema validators on update
  }).select("-password");

  if (!updatedUser) {
    throw new Error("User not found");
  }

  return updatedUser;
};

// ---- Delete user by ID ----
const deleteUser = async (id) => {
  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw new Error("User not found");
  }
  return deletedUser;
};

// ---- Login user ----
const loginUser = async (email, password) => {
  // Find user by email
  console.log(email,password);
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Compare entered password with stored hashed password
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new Error("Invalid email or password");
  }

  // Generate a JWT token valid for 7 days
  const token = jwt.sign(
    { id: user._id, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  };
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
};