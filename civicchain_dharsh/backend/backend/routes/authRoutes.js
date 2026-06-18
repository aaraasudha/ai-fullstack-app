import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();


// ========================
// REGISTER USER
// ========================

router.post("/register", async (req, res) => {
  try {

    const { name, email, password, role, department } = req.body;

    // check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "citizen",   // default role
      department: role === "authority" ? department : null
    });

    await user.save();

    res.status(201).json({
      message: "User registered successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
});


// ========================
// LOGIN USER / AUTHORITY
// ========================

router.post("/login", async (req, res) => {
  try {

    const { email, password, department } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    // department validation for authority
    if (user.role === "authority") {

      if (!department) {
        return res.status(400).json({
          message: "Department is required for authority login"
        });
      }

      if (user.department !== department) {
        return res.status(400).json({
          message: "Incorrect department selected"
        });
      }

    }

    // create token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        department: user.department
      },
      "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
});


// ========================
// GET CURRENT USER
// ========================

router.get("/me", async (req, res) => {
  try {

    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No token provided"
      });
    }

    const decoded = jwt.verify(token, "secretkey");

    const user = await User.findById(decoded.id).select("-password");

    res.json(user);

  } catch (error) {
    res.status(401).json({
      message: "Invalid token"
    });
  }
});

export default router;