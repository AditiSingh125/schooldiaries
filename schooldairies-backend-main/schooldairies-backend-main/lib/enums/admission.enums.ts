export enum ADMISSION_TYPE {
  NEW = "New",
  TRANSFER = "Transfer",
  LATERAL_ENTRY = "Lateral Entry",
  RE_ADMISSION = "Re-Admission",
}

export enum ADMISSION_STATUS {
  PENDING = "Pending",
  UNDER_REVIEW = "Under Review",
  DOCUMENTS_PENDING = "Documents Pending",
  INTERVIEW_SCHEDULED = "Interview Scheduled",
  APPROVED = "Approved",
  WAITLISTED = "Waitlisted",
  REJECTED = "Rejected",
  ENROLLED = "Enrolled",
  CANCELLED = "Cancelled",
}

export enum GENDER {
  MALE = "Male",
  FEMALE = "Female",
  OTHER = "Other",
}

export enum CATEGORY {
  GENERAL = "General",
  OBC = "OBC",
  SC = "SC",
  ST = "ST",
  EWS = "EWS",
}

export enum ENTITY_TYPE {
  SCHOOL = "School",
  COLLEGE = "College",
}

export enum DOCUMENT_TYPE {
  BIRTH_CERTIFICATE = "Birth Certificate",
  AADHAR_CARD = "Aadhar Card",
  PREVIOUS_MARKSHEET = "Previous Marksheet",
  TRANSFER_CERTIFICATE = "Transfer Certificate",
  MIGRATION_CERTIFICATE = "Migration Certificate",
  CHARACTER_CERTIFICATE = "Character Certificate",
  CASTE_CERTIFICATE = "Caste Certificate",
  INCOME_CERTIFICATE = "Income Certificate",
  PHOTO = "Photo",
  SIGNATURE = "Signature",
  OTHER = "Other",
}

export enum PAYMENT_STATUS {
  PENDING = "Pending",
  PARTIAL = "Partial",
  PAID = "Paid",
  REFUNDED = "Refunded",
  FAILED = "Failed",
}