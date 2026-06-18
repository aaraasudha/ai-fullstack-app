import express from "express";

import Issue from "../models/Issue.js";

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

// CREATE ISSUE (WITH IMAGE)

// =======================



router.post("/", authenticateToken, upload.single("image"), async (req, res) => {

  try {

    const { title, description, location, department } = req.body;

    // Auto-classify department if not provided or override for specific keywords
    let classifiedDepartment = department;
    if (!department || department === "other") {
      classifiedDepartment = classifyDepartment(title, description);
    } else {
      // Still check if keywords suggest a different department
      const suggestedDept = classifyDepartment(title, description);
      if (suggestedDept !== "other") {
        classifiedDepartment = suggestedDept;
      }
    }



    const newIssue = new Issue({

      title,

      description,

      location,

      department: classifiedDepartment || "other",

      image: req.file ? req.file.filename : null,

      author: req.user ? req.user._id : null,

    });



    const savedIssue = await newIssue.save();

    

    // Also save to community issues collection

    const communityIssue = new CommunityIssue({

      title,

      description,

      location,

      department: classifiedDepartment || "other",

      image: req.file ? req.file.filename : null,

      originalIssueId: savedIssue._id,

    });

    

    await communityIssue.save();

    console.log("Issue also saved to community issues collection");

    

    // populate author before returning

    const populated = await Issue.findById(savedIssue._id).populate("author", "name email");

    res.status(201).json(populated);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});



// =======================

// GET ALL ISSUES (SORT BY VOTES)

// =======================



router.get("/", async (req, res) => {

  try {

    const { department } = req.query;

    let query = {};

    

    // Filter by department if provided

    if (department) {

      query.department = department;

    }

    

    const issues = await Issue.find(query).sort({ votes: -1 }).populate("author", "name email");



    res.json({ total: issues.length, issues });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});



// =======================

// GET ISSUES SUBMITTED BY AUTHENTICATED USER

// NOTE: placed before parameterized routes so "mine" isn't treated as an id

// =======================



router.get("/mine", authenticateToken, async (req, res) => {

  try {

    const issues = await Issue.find({ author: req.user._id }).sort({ createdAt: -1 }).populate("author", "name email");



    res.json({ total: issues.length, issues });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});



// =======================

// GET SINGLE ISSUE

// =======================



router.get("/:id", async (req, res) => {

  try {

    const issue = await Issue.findById(req.params.id).populate("author", "name email");



    if (!issue) {

      return res.status(404).json({ message: "Issue not found" });

    }



    res.json(issue);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});





// =======================

// UPDATE ISSUE STATUS

// =======================



router.put("/:id/status", async (req, res) => {

  try {

    const { status } = req.body;



    const updatedIssue = await Issue.findByIdAndUpdate(

      req.params.id,

      { status },

      { new: true }

    );



    res.json(updatedIssue);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});





// =======================

// DELETE ISSUE (DEPARTMENT SPECIFIC)

// =======================



router.delete("/:id", authenticateToken, requireAuthority, async (req, res) => {

  try {

    const issue = await Issue.findById(req.params.id);



    if (!issue) {

      return res.status(404).json({ message: "Issue not found" });

    }



    // Check if the issue belongs to the authority's department

    if (issue.department !== req.user.department) {

      return res.status(403).json({ 

        message: "You can only delete issues from your department" 

      });

    }



    await Issue.findByIdAndDelete(req.params.id);



    res.json({ message: "Issue deleted successfully" });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});





// =======================

// UPVOTE ISSUE

// =======================



router.put("/:id/vote", async (req, res) => {

  try {



    const issue = await Issue.findByIdAndUpdate(

      req.params.id,

      { $inc: { votes: 1 } },

      { new: true }

    );



    res.json(issue);



  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});





export default router;