import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

const MONGO_URI = "mongodb://127.0.0.1:27017/civicchain";

const AUTHORITY_ACCOUNTS = [
  {
    name: "Water Supply Department",
    email: "Watersupply@123",
    password: "svcet@123",
    role: "authority",
    department: "water"
  },
  {
    name: "Sanitation Department",
    email: "Sanitation@12",
    password: "svcet@123",
    role: "authority",
    department: "sanitation"
  },
  {
    name: "Electricity Department",
    email: "Electricity@123",
    password: "svcet@123",
    role: "authority",
    department: "electricity"
  },
  {
    name: "Roads Department",
    email: "Roads@123",
    password: "svcet@123",
    role: "authority",
    department: "roads"
  }
];

async function seedAuthorities() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    for (const account of AUTHORITY_ACCOUNTS) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: account.email });
      
      if (existingUser) {
        console.log(`User ${account.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(account.password, salt);

      // Create user
      const newUser = new User({
        name: account.name,
        email: account.email,
        password: hashedPassword,
        role: account.role,
        department: account.department
      });

      await newUser.save();
      console.log(`Created authority account: ${account.email} (${account.department})`);
    }

    console.log("\nAll authority accounts created successfully!");
    console.log("\nLogin credentials:");
    console.log("Water Supply: Watersupply@123 / svcet@123");
    console.log("Sanitation: Sanitation@12 / svcet@123");
    console.log("Electricity: Electricity@123 / svcet@123");
    console.log("Roads: Roads@123 / svcet@123");

  } catch (error) {
    console.error("Error seeding authorities:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB");
  }
}

seedAuthorities();
