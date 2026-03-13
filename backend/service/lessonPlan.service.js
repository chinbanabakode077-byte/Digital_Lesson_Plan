// ============================================================
// service/lessonPlan.service.js - Business logic for Lesson Plans
// ============================================================

const LessonPlan = require("../model/lessonPlan.model");

// ---- Create a new lesson plan (Teacher only) ----
const createLessonPlan = async (data, teacherId) => {
  const lessonPlan = new LessonPlan({
    ...data,
    createdBy: teacherId,
    status: "draft", // always starts as draft
  });

  const saved = await lessonPlan.save();
  return saved;
};

// ---- Update a lesson plan (Teacher — only if draft or rejected) ----
const updateLessonPlan = async (id, data, teacherId) => {
  const lessonPlan = await LessonPlan.findById(id);

  if (!lessonPlan) throw new Error("Lesson plan not found");

  // Only the teacher who created it can edit it
  if (lessonPlan.createdBy.toString() !== teacherId) {
    throw new Error("You are not allowed to edit this lesson plan");
  }

  // Can only edit if status is draft or rejected
  if (!["draft", "rejected"].includes(lessonPlan.status)) {
    throw new Error(
      "Lesson plan cannot be edited. It has already been submitted or approved."
    );
  }

  // Update the fields
  const updated = await LessonPlan.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  return updated;
};

// ---- Submit lesson plan to HOD (Teacher) ----
const submitLessonPlan = async (id, teacherId) => {
  const lessonPlan = await LessonPlan.findById(id);

  if (!lessonPlan) throw new Error("Lesson plan not found");

  if (lessonPlan.createdBy.toString() !== teacherId) {
    throw new Error("You can only submit your own lesson plans");
  }

  // Can only submit if it's a draft or rejected
  if (!["draft", "rejected"].includes(lessonPlan.status)) {
    throw new Error("Only draft or rejected lesson plans can be submitted");
  }

  lessonPlan.status = "submitted";
  lessonPlan.rejectionReason = null; // clear previous rejection reason if any
  await lessonPlan.save();

  return lessonPlan;
};

// ---- Get a single lesson plan by ID ----
const getLessonPlanById = async (id) => {
  const lessonPlan = await LessonPlan.findById(id)
    .populate("createdBy", "firstName lastName email role") // show teacher info
    .populate("reviewedBy", "firstName lastName email role"); // show HOD info

  if (!lessonPlan) throw new Error("Lesson plan not found");

  return lessonPlan;
};

// ---- Get all lesson plans created by a specific teacher ----
const getLessonPlansByTeacher = async (teacherId) => {
  const lessonPlans = await LessonPlan.find({ createdBy: teacherId }).sort({
    createdAt: -1, // newest first
  });

  return lessonPlans;
};

// ---- Search lesson plans ----
// Teachers see only their own; HOD and Principal see all
const searchLessonPlans = async (query, user) => {
  const { subject, topic, status, bsm } = query;

  // Build filter dynamically based on what's provided
  const filter = {};

  if (subject) filter.subject = { $regex: subject, $options: "i" }; // case-insensitive search
  if (topic) filter.topic = { $regex: topic, $options: "i" };
  if (status) filter.status = status;
  if (bsm) filter.bsm = { $regex: bsm, $options: "i" };

  // Teachers can only search their own lesson plans
  if (user.role === "Teacher") {
    filter.createdBy = user.id;
  }

  const lessonPlans = await LessonPlan.find(filter)
    .populate("createdBy", "firstName lastName")
    .sort({ createdAt: -1 });

  return lessonPlans;
};

// ---- Approve lesson plan (HOD only) ----
const approveLessonPlan = async (id, hodId) => {
  const lessonPlan = await LessonPlan.findById(id);

  if (!lessonPlan) throw new Error("Lesson plan not found");

  if (lessonPlan.status !== "submitted") {
    throw new Error("Only submitted lesson plans can be approved");
  }

  lessonPlan.status = "approved";
  lessonPlan.reviewedBy = hodId;
  lessonPlan.rejectionReason = null;
  await lessonPlan.save();

  return lessonPlan;
};

// ---- Reject lesson plan (HOD only) ----
const rejectLessonPlan = async (id, hodId, reason) => {
  const lessonPlan = await LessonPlan.findById(id);

  if (!lessonPlan) throw new Error("Lesson plan not found");

  if (lessonPlan.status !== "submitted") {
    throw new Error("Only submitted lesson plans can be rejected");
  }

  if (!reason) throw new Error("Rejection reason is required");

  lessonPlan.status = "rejected";
  lessonPlan.reviewedBy = hodId;
  lessonPlan.rejectionReason = reason;
  await lessonPlan.save();

  return lessonPlan;
};

// ---- Get lesson plan for printing (only if approved) ----
const getLessonPlanForPrint = async (id) => {
  const lessonPlan = await LessonPlan.findById(id)
    .populate("createdBy", "firstName lastName email")
    .populate("reviewedBy", "firstName lastName");

  if (!lessonPlan) throw new Error("Lesson plan not found");

  if (lessonPlan.status !== "approved") {
    throw new Error("Only approved lesson plans can be printed");
  }

  return lessonPlan;
};

module.exports = {
  createLessonPlan,
  updateLessonPlan,
  submitLessonPlan,
  getLessonPlanById,
  getLessonPlansByTeacher,
  searchLessonPlans,
  approveLessonPlan,
  rejectLessonPlan,
  getLessonPlanForPrint,
};