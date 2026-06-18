import mongoose from "mongoose";

const issueSchema = new mongoose.Schema({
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
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    default: "pending"
  },

  votes: {
  type: Number,
  default: 0
},
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Issue = mongoose.model("Issue", issueSchema);

export default Issue;