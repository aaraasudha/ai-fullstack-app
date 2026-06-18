import express from "express";
import Issue from "../models/Issue.js";
import multer from "multer";
import jwt from "jsonwebtoken";

const router = express.Router();

// Keyword-based department detection
const DEPARTMENT_KEYWORDS = {
  water: ["water", "pipe", "leak", "flood", "drainage", "sewage", "sewer", "pump", "water supply", "tap", "pipeline", "storm water"],
  sanitation: ["sanitation", "garbage", "trash", "waste", "cleaning", "toilet", "public toilet", "dump", "litter", "hygiene", "septic"],
  electricity: ["electricity", "power", "electric", "light", "street light", "transformer", "wires", "cable", "current", "voltage", "outage", "meter"],
  roads: ["road", "pothole", "street", "traffic", "sign", "pavement", "sidewalk", "bridge", "construction", "digging", "manhole", "roadblock"]
};

function detectDepartment(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const scores = {};
  
  for (const [dept, keywords] of Object.entries(DEPARTMENT_KEYWORDS)) {
    scores[dept] = keywords.reduce((count, keyword) => {
      return count + (text.includes(keyword.toLowerCase()) ? 1 : 0);
    }, 0);
  }
  
  // Find department with highest score
  const detected = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  
  // Return detected department if score > 0, otherwise default to sanitation
  return detected && detected[1] > 0 ? detected[0] : "sanitation";
}

// Middleware to verify JWT token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, "secretkey");
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

const storage = multer.diskStorage({
  destination: (req,file,cb)=>{
    cb(null,"uploads/");
  },
  filename: (req,file,cb)=>{
    cb(null,Date.now()+"-"+file.originalname);
  }
});

const upload = multer({storage});

router.post("/", upload.single("image"), async (req,res)=>{

  try{

    const {
      title,
      description,
      location,
      latitude,
      longitude
    } = req.body;

    // Auto-detect department based on complaint content
    const detectedDepartment = detectDepartment(title, description);

    const newIssue = new Issue({
      title,
      description,
      location,
      latitude,
      longitude,
      department: detectedDepartment,
      image: req.file ? req.file.filename : null
    });

    const savedIssue = await newIssue.save();

    res.status(201).json({
      message: `Issue reported and assigned to ${detectedDepartment} department`,
      detectedDepartment,
      issue: savedIssue
    });

  }catch(err){

    res.status(500).json({
      error:err.message
    });

  }

});

router.get("/", async (req,res)=>{

  const issues = await Issue.find().sort({votes:-1});

  res.json({
    total:issues.length,
    issues
  });

});

router.delete("/:id", authMiddleware, async (req,res)=>{

  try {
    // Only authorities can delete issues
    if (req.user.role !== "authority") {
      return res.status(403).json({ message: "Access denied. Authorities only." });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // Check if issue belongs to the authority's department
    if (issue.department !== req.user.department) {
      return res.status(403).json({ message: "You can only delete issues from your department" });
    }

    await Issue.findByIdAndDelete(req.params.id);
    res.json({message:"Issue deleted"});

  } catch (error) {
    res.status(500).json({ message: "Error deleting issue", error: error.message });
  }

});

router.put("/:id/vote", async (req,res)=>{

  const issue = await Issue.findByIdAndUpdate(
    req.params.id,
    {$inc:{votes:1}},
    {new:true}
  );

  res.json(issue);

});

// Update issue status (for authorities only)
router.put("/:id/status", authMiddleware, async (req, res) => {
  try {
    // Only authorities can update status
    if (req.user.role !== "authority") {
      return res.status(403).json({ message: "Access denied. Authorities only." });
    }

    const { status } = req.body;
    const validStatuses = ["Open", "In Progress", "Completed", "Closed"];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`
      });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // Check if issue belongs to the authority's department
    if (issue.department !== req.user.department) {
      return res.status(403).json({ message: "You can only update issues from your department" });
    }

    const updatedIssue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({
      message: `Issue status updated to ${status}`,
      issue: updatedIssue
    });

  } catch (error) {
    res.status(500).json({ message: "Error updating issue status", error: error.message });
  }
});

// Get issues for authority's department only
router.get("/department/my-issues", authMiddleware, async (req, res) => {
  try {
    // Check if user is an authority
    if (req.user.role !== "authority") {
      return res.status(403).json({ message: "Access denied. Authorities only." });
    }

    // Get issues for the authority's department
    const issues = await Issue.find({ department: req.user.department }).sort({ createdAt: -1 });

    res.json({
      department: req.user.department,
      total: issues.length,
      issues
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching department issues", error: error.message });
  }
});

export default router;
