// ============================================================
// Program Outcomes (POs) — NIT Polytechnic, Nagpur (as per lesson plan form)
// ============================================================

/** PO code → full text. Used for dropdown labels and print view. */
const PROGRAM_OUTCOMES = [
  { code: "PO1", label: "Basic and Discipline specific knowledge" },
  { code: "PO2", label: "Problem analysis" },
  { code: "PO3", label: "Design / development of solutions" },
  { code: "PO4", label: "Engineering Tools, Experimentation and Testing" },
  { code: "PO5", label: "Engineering practices for society, sustainability and environment" },
  { code: "PO6", label: "Project Management" },
  { code: "PO7", label: "Life-Long Learning" },
];

/** PSOs for the "PO'S & PSO'S mapped" table (headers only; no full definitions on form). */
const PROGRAM_SPECIFIC_OUTCOMES = [
  { code: "PSO1" },
  { code: "PSO2" },
  { code: "PSO3" },
];

/** Class Activity Schedule row labels (fixed phases). */
const ACTIVITY_PHASES = [
  "Prerequisite & Introduction",
  "Development of Topic",
  "Consolidation (summarization)",
];

module.exports = {
  PROGRAM_OUTCOMES,
  PROGRAM_SPECIFIC_OUTCOMES,
  ACTIVITY_PHASES,
};
