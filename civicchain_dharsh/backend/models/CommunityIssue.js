import mongoose from "mongoose";

const communityIssueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  image: {
    type: String
  },
  department: {
    type: String,
    default: "other"
  },
  status: {
    type: String,
    default: "pending"
  },
  votes: {
    type: Number,
    default: 0
  },
  communityVerified: {
    type: Boolean,
    default: false
  },
  communityNotes: {
    type: String,
    default: ""
  },
  originalIssueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Issue'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const CommunityIssue = mongoose.model("CommunityIssue", communityIssueSchema);

export default CommunityIssue;
