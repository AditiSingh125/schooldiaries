export interface PlanLimits {
  studentLimit: number;
  facultyLimit: number;
  branchLimit: number;
  departmentLimit: number;
  storageLimitGB: number;
  aiCredits: number;
  smsCredits: number;
  emailCredits: number;
  whatsappCredits: number;
  featureAccess: string[];
}

export const SUBSCRIPTION_PLANS: Record<string, PlanLimits> = {
  Starter: {
    studentLimit: 500,
    facultyLimit: 50,
    branchLimit: 1,
    departmentLimit: 5,
    storageLimitGB: 5,
    aiCredits: 100,
    smsCredits: 500,
    emailCredits: 1000,
    whatsappCredits: 100,
    featureAccess: ["core_erp", "attendance", "marks"],
  },
  Growth: {
    studentLimit: 2000,
    facultyLimit: 200,
    branchLimit: 3,
    departmentLimit: 15,
    storageLimitGB: 20,
    aiCredits: 500,
    smsCredits: 2500,
    emailCredits: 5000,
    whatsappCredits: 500,
    featureAccess: ["core_erp", "attendance", "marks", "timetable", "notices"],
  },
  Professional: {
    studentLimit: 5000,
    facultyLimit: 500,
    branchLimit: 5,
    departmentLimit: 30,
    storageLimitGB: 50,
    aiCredits: 2000,
    smsCredits: 10000,
    emailCredits: 20000,
    whatsappCredits: 2000,
    featureAccess: ["core_erp", "attendance", "marks", "timetable", "notices", "admissions", "examinations", "support_priority"],
  },
  Enterprise: {
    studentLimit: 50000,
    facultyLimit: 5000,
    branchLimit: 20,
    departmentLimit: 100,
    storageLimitGB: 500,
    aiCredits: 20000,
    smsCredits: 100000,
    emailCredits: 200000,
    whatsappCredits: 20000,
    featureAccess: ["core_erp", "attendance", "marks", "timetable", "notices", "admissions", "examinations", "support_priority", "ai_insights", "custom_domain"],
  },
};
