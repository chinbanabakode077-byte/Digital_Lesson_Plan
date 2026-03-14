// ============================================================
// model/lessonPlan.model.js - Mongoose Schema for Lesson Plan
// ============================================================

const mongoose = require("mongoose");

const lessonPlanSchema = new mongoose.Schema(
  {
    // Branch / Semester / Master  e.g. "CO6K-A"
    bsm: {
      type: String,
      required: [true, "BSM (Branch/Semester/Master) is required"],
      trim: true,
    },

    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },

    topic: {
      type: String,
      required: [true, "Topic is required"],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, "Date is required"],
    },

    facultyName: {
      type: String,
      required: [true, "Faculty name is required"],
      trim: true,
    },

    generalObjective: {
      type: String,
      required: [true, "General objective is required"],
    },

    specificObjectives: {
      type: String, // Topic Outcomes
      required: [true, "Specific objectives are required"],
    },

    // Program Outcomes — multiple can be selected (checkboxes)
    mappingPOs: {
      type: [String], // e.g. ["PO1", "PO2", "PO5"]
      default: [],
    },

    realTimeExample: {
      type: String,
      required: [true, "Real-time example is required"],
    },

    // Class Activity Schedule — 3 rows: Prerequisite & Introduction, Development of Topic, Consolidation
    classActivitySchedule: {
      type: [
        {
          time: { type: String, default: "" },
          topicTeachingPoints: { type: String, default: "" },
          teacherActivity: { type: String, default: "" },
          studentsActivity: { type: String, default: "" },
          tools: { type: String, default: "" },
        },
      ],
      default: () =>
        Array(3).fill({
          time: "",
          topicTeachingPoints: "",
          teacherActivity: "",
          studentsActivity: "",
          tools: "",
        }),
    },

    homeworkAssignments: {
      type: String,
      default: "",
    },

    sessionClassOutcome: {
      type: String,
      default: "",
    },

    // Workflow status
    status: {
      type: String,
      enum: ["draft", "submitted", "approved", "rejected"],
      default: "draft",
    },

    // Rejection reason from HOD
    rejectionReason: {
      type: String,
      default: null,
    },

    // Teacher who created this lesson plan
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // HOD who reviewed this lesson plan
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("LessonPlan", lessonPlanSchema);