export enum ASSIGNMENT_TYPE {
  HOMEWORK = "Homework",
  PROJECT = "Project",
  LAB_ASSIGNMENT = "Lab Assignment",
  CASE_STUDY = "Case Study",
  RESEARCH_PAPER = "Research Paper",
  PRESENTATION = "Presentation",
  QUIZ = "Quiz",
}

export enum ASSIGNMENT_STATUS {
  DRAFT = "Draft",
  PUBLISHED = "Published",
  CLOSED = "Closed",
  CANCELLED = "Cancelled",
}

export enum SUBMISSION_STATUS {
  NOT_SUBMITTED = "Not Submitted",
  SUBMITTED = "Submitted",
  LATE_SUBMITTED = "Late Submitted",
  GRADED = "Graded",
  RESUBMISSION_REQUESTED = "Resubmission Requested",
}

export enum SUBMISSION_MODE {
  FILE_UPLOAD = "File Upload",
  TEXT_ENTRY = "Text Entry",
  LINK = "Link",
  OFFLINE = "Offline",
}