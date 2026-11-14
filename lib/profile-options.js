// Options for profile fields and Team page filters. Edit these lists freely —
// the model validation, profile form and filters all read from here.

export const BRANCHES = [
  { value: "CSE", label: "Computer Engineering" },
  { value: "IT", label: "Information Technology" },
  { value: "ECE", label: "Electronics & Communication" },
  { value: "EE", label: "Electrical Engineering" },
  { value: "ME", label: "Mechanical Engineering" },
  { value: "CE", label: "Civil Engineering" },
  { value: "PIE", label: "Production & Industrial" },
  { value: "OTHER", label: "Other" },
];

export const DEPARTMENTS = [
  { value: "oratory", label: "Oratory", hi: "वक्तृत्व" },
  { value: "debating", label: "Debating", hi: "वाद-विवाद" },
  { value: "writing", label: "Writing", hi: "लेखन" },
  { value: "editing", label: "Editing", hi: "संपादन" },
  { value: "media", label: "Media", hi: "मीडिया" },
];

export const BRANCH_VALUES = BRANCHES.map((b) => b.value);
export const DEPARTMENT_VALUES = DEPARTMENTS.map((d) => d.value);

// Batch = year of graduation (e.g. 2027).
export const BATCH_MIN = 2000;
export const BATCH_MAX = 2100;

export const branchLabel = (v) => BRANCHES.find((b) => b.value === v)?.label ?? v;
export const departmentLabel = (v) => DEPARTMENTS.find((d) => d.value === v)?.label ?? v;
