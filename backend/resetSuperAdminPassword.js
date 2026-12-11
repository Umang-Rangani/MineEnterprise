require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/User");
const connectDB = require("./config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function resetPassword() {
  try {
    const email = "up24419@gmail.com";

    const password = await ask("Enter new SuperAdmin password: ");
    const confirmPassword = await ask("Confirm new password: ");

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    await connectDB();

    const user = await User.findOne({
      email,
      role: "SuperAdmin",
      companyId: null,
    }).select("+password");

    if (!user) {
      throw new Error("SuperAdmin account not found.");
    }

    user.password = await bcrypt.hash(password, 12);
    user.status = "Active";

    await user.save();

    console.log("SuperAdmin password reset successfully.");
  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

resetPassword();
