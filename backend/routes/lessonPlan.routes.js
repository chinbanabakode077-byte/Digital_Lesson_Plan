// ============================================================
// routes/lessonPlan.routes.js - API routes for Lesson Plans
// ============================================================

const express = require("express");
const router = express.Router();
const lessonPlanController = require("../controller/lessonPlan.controller");
const { verifyToken, allowRoles } = require("../middleware/auth.middleware");

// All lesson plan routes require a valid JWT token
// verifyToken runs first, then the role check, then the controller

// ---- Teacher Routes ----
router.post(
  "/",
  verifyToken,
  allowRoles("Teacher"),
  lessonPlanController.createLessonPlan
); // Create lesson plan

router.put(
  "/:id",
  verifyToken,
  allowRoles("Teacher"),
  lessonPlanController.updateLessonPlan
); // Edit lesson plan (draft/rejected only)

router.patch(
  "/:id/submit",
  verifyToken,
  allowRoles("Teacher"),
  lessonPlanController.submitLessonPlan
); // Submit to HOD

router.get(
  "/my",
  verifyToken,
  allowRoles("Teacher"),
  lessonPlanController.getMyLessonPlans
); // Get teacher's own lesson plans

// ---- HOD Routes ----
router.patch(
  "/:id/approve",
  verifyToken,
  allowRoles("HOD"),
  lessonPlanController.approveLessonPlan
); // Approve lesson plan

router.patch(
  "/:id/reject",
  verifyToken,
  allowRoles("HOD"),
  lessonPlanController.rejectLessonPlan
); // Reject lesson plan

// ---- Shared Routes (Teacher, HOD, Principal) ----
router.get(
  "/search",
  verifyToken,
  allowRoles("Teacher", "HOD", "Principal"),
  lessonPlanController.searchLessonPlans
); // Search lesson plans

router.get(
  "/program-outcomes",
  verifyToken,
  allowRoles("Teacher", "HOD", "Principal"),
  lessonPlanController.getProgramOutcomes
); // Get PO list for dropdown (full labels)

router.get(
  "/:id/print",
  verifyToken,
  allowRoles("Teacher", "HOD", "Principal"),
  lessonPlanController.printLessonPlan
); // Print (approved only)

router.get(
  "/:id",
  verifyToken,
  allowRoles("Teacher", "HOD", "Principal"),
  lessonPlanController.getLessonPlanById
); // Get by ID

module.exports = router;