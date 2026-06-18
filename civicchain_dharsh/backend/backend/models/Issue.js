import mongoose from "mongoose";

const IssueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      required: true
    },

    latitude: {
      type: Number,
      required: true
    },

    longitude: {
      type: Number,
      required: true
    },

    department: {
      type: String,
      required: true,
      enum: ["water", "sanitation", "electricity", "roads"]
    },

    status: {
      type: String,
      default: "Open"
    },

    votes: {
      type: Number,
      default: 0
    },

    image: {
      type: String,
      default: null
    },

    assignedTo: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Issue", IssueSchema);
