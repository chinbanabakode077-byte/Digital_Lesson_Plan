// Run this to generate a fresh bcrypt hash
// Command: node seed/generateHash.js

const bcrypt = require("bcryptjs");

const hashPassword = async () => {
  const hash = await bcrypt.hash("principal123", 10);
  console.log("Your hashed password:");
  console.log(hash);
};

hashPassword();