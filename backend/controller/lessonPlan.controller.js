// ============================================================
// controller/lessonPlan.controller.js - HTTP handlers for Lesson Plans
// ============================================================

const lessonPlanService = require("../service/lessonPlan.service");
const { PROGRAM_OUTCOMES } = require("../constants/programOutcomes");

// ---- Create lesson plan ----
const createLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.createLessonPlan(
      req.body,
      req.user.id // teacher ID from JWT token
    );
    res.status(201).json({
      success: true,
      message: "Lesson plan created successfully",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Update lesson plan ----
const updateLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.updateLessonPlan(
      req.params.id,
      req.body,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Lesson plan updated successfully",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Submit lesson plan to HOD ----
const submitLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.submitLessonPlan(
      req.params.id,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Lesson plan submitted to HOD successfully",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Get lesson plan by ID ----
const getLessonPlanById = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.getLessonPlanById(req.params.id);
    res.status(200).json({
      success: true,
      message: "Lesson plan fetched successfully",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

// ---- Get all lesson plans by logged-in teacher ----
const getMyLessonPlans = async (req, res) => {
  try {
    const lessonPlans = await lessonPlanService.getLessonPlansByTeacher(
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Your lesson plans fetched successfully",
      data: lessonPlans,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---- Search lesson plans ----
const searchLessonPlans = async (req, res) => {
  try {
    // Search filters come from query params e.g. ?subject=Maths&status=approved
    const lessonPlans = await lessonPlanService.searchLessonPlans(
      req.query,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Search results fetched successfully",
      data: lessonPlans,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---- Approve lesson plan (HOD only) ----
const approveLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.approveLessonPlan(
      req.params.id,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Lesson plan approved successfully",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Reject lesson plan (HOD only) ----
const rejectLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.rejectLessonPlan(
      req.params.id,
      req.user.id,
      req.body.reason // rejection reason from request body
    );
    res.status(200).json({
      success: true,
      message: "Lesson plan rejected",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ---- Get program outcomes (for dropdown / labels) ----
const getProgramOutcomes = async (req, res) => {
  res.status(200).json({
    success: true,
    data: PROGRAM_OUTCOMES,
  });
};

// ---- Get lesson plan for printing ----
const printLessonPlan = async (req, res) => {
  try {
    const lessonPlan = await lessonPlanService.getLessonPlanForPrint(
      req.params.id
    );
    res.status(200).json({
      success: true,
      message: "Lesson plan ready for print",
      data: lessonPlan,
    });
  } catch (error) {
    res.status(403).json({ success: false, message: error.message });
  }
};

module.exports = {
  createLessonPlan,
  updateLessonPlan,
  submitLessonPlan,
  getLessonPlanById,
  getMyLessonPlans,
  searchLessonPlans,
  approveLessonPlan,
  rejectLessonPlan,
  getProgramOutcomes,
  printLessonPlan,
};