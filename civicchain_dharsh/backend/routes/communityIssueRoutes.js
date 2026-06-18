import express from "express";
import CommunityIssue from "../models/CommunityIssue.js";
import multer from "multer";
import { authenticateToken, requireAuthority } from "../middleware/auth.js";

const router = express.Router();

// Department classification based on keywords
const DEPARTMENT_KEYWORDS = {
  roads: ["road", "pothole", "street", "highway", "traffic", "signal", "sign", "bridge", "sidewalk", "pavement", "asphalt"],
  sanitation: ["garbage", "trash", "waste", "sewage", "drain", "cleaning", "dump", "litter", "sewer", "toilet", "sanitation"],
  water: ["water", "leak", "pipe", "flood", "drainage", "sewage", "tap", "hydrant", "pump"],
  electricity: ["electric", "power", "light", "wire", "pole", "transformer", "outage", "blackout", "voltage"]
};

function classifyDepartment(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const scores = {};
  
  for (const [dept, keywords] of Object.entries(DEPARTMENT_KEYWORDS)) {
    scores[dept] = keywords.filter(keyword => text.includes(keyword)).length;
  }
  
  const bestMatch = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return bestMatch && bestMatch[1] > 0 ? bestMatch[0] : "other";
}

// =======================
// MULTER CONFIGURATION
// =======================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// =======================
// CREATE COMMUNITY ISSUE (WITH IMAGE)
// =======================

router.post("/", upload.single("image"), async (req, res) => {
  try {
    console.log("POST /api/community-issues received");
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);
    
    const { title, description, location, department, originalIssueId } = req.body;

    if (!title || !description || !location) {
      console.log("Missing required fields");
      return res.status(400).json({ error: "Missing required fields: title, description, location" });
    }

    const newCommunityIssue = new CommunityIssue({
      title,
      description,
      location,
      department: department || classifyDepartment(title, description),
      image: req.file ? req.file.filename : null,
      originalIssueId: originalIssueId || null,
    });

    console.log("Saving community issue:", newCommunityIssue);
    const savedCommunityIssue = await newCommunityIssue.save();
    console.log("Community issue saved successfully:", savedCommunityIssue);

    res.status(201).json(savedCommunityIssue);
  } catch (error) {
    console.error("Error creating community issue:", error);
    res.status(500).json({ error: error.message });
  }
});

// =======================
// GET ALL COMMUNITY ISSUES (SORT BY VOTES)
// =======================

router.get("/", async (req, res) => {
  try {
    const { department, communityVerified } = req.query;
    let query = {};
    
    // Filter by department if provided
    if (department) {
      query.department = department;
    }
    
    // Filter by community verification if provided
    if (communityVerified !== undefined) {
      query.communityVerified = communityVerified === 'true';
    }
    
    const communityIssues = await CommunityIssue.find(query).sort({ votes: -1 });

    res.json({
      total: communityIssues.length,
      communityIssues,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// GET SINGLE COMMUNITY ISSUE
// =======================

router.get("/:id", async (req, res) => {
  try {
    const communityIssue = await CommunityIssue.findById(req.params.id);

    if (!communityIssue) {
      return res.status(404).json({ message: "Community issue not found" });
    }

    res.json(communityIssue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// UPDATE COMMUNITY ISSUE STATUS
// =======================

router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const updatedCommunityIssue = await CommunityIssue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(updatedCommunityIssue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// VERIFY COMMUNITY ISSUE
// =======================

router.put("/:id/verify", async (req, res) => {
  try {
    const { communityVerified, communityNotes } = req.body;

    const updatedCommunityIssue = await CommunityIssue.findByIdAndUpdate(
      req.params.id,
      { 
        communityVerified: communityVerified !== undefined ? communityVerified : true,
        communityNotes: communityNotes || ""
      },
      { new: true }
    );

    res.json(updatedCommunityIssue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// DELETE COMMUNITY ISSUE (DEPARTMENT SPECIFIC)
// =======================

router.delete("/:id", authenticateToken, requireAuthority, async (req, res) => {
  try {
    const communityIssue = await CommunityIssue.findById(req.params.id);

    if (!communityIssue) {
      return res.status(404).json({ message: "Community issue not found" });
    }

    // Check if the issue belongs to the authority's department
    if (communityIssue.department !== req.user.department) {
      return res.status(403).json({ 
        message: "You can only delete issues from your department" 
      });
    }

    await CommunityIssue.findByIdAndDelete(req.params.id);

    res.json({ message: "Community issue deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// UPVOTE COMMUNITY ISSUE
// =======================

router.put("/:id/vote", async (req, res) => {
  try {
    const communityIssue = await CommunityIssue.findByIdAndUpdate(
      req.params.id,
      { $inc: { votes: 1 } },
      { new: true }
    );

    res.json(communityIssue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
