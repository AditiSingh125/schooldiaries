import collegeDao from "../dao/collegeDao";
import studentDao from "../dao/studentDao";
import facultyDao from "../dao/facultyDao";
import { SUBSCRIPTION_PLANS } from "../../lib/constants/subscriptionPlans";

export async function checkSubscriptionLimit(
  collegeId: string,
  resourceType: "student" | "faculty" | "branch" | "department"
): Promise<{ allowed: boolean; message?: string }> {
  try {
    const college = await collegeDao.findById(collegeId);
    if (!college) {
      return { allowed: false, message: "Institution not found." };
    }

    const planLimits = SUBSCRIPTION_PLANS[college.plan];
    if (!planLimits) {
      // Default fallback if plan is unspecified/unknown
      return { allowed: true };
    }

    if (resourceType === "student") {
      const studentCount = await studentDao.find({ college: collegeId }).then(res => res.length);
      if (studentCount >= planLimits.studentLimit) {
        return {
          allowed: false,
          message: `Subscription limit reached: The current plan (${college.plan}) allows a maximum of ${planLimits.studentLimit} students. Please upgrade to a higher tier.`,
        };
      }
    } else if (resourceType === "faculty") {
      const facultyCount = await facultyDao.find({ college: collegeId }).then(res => res.length);
      if (facultyCount >= planLimits.facultyLimit) {
        return {
          allowed: false,
          message: `Subscription limit reached: The current plan (${college.plan}) allows a maximum of ${planLimits.facultyLimit} faculty members. Please upgrade to a higher tier.`,
        };
      }
    } else if (resourceType === "branch") {
      const branchCount = (college as any).branches?.length || 0;
      if (branchCount >= planLimits.branchLimit) {
        return {
          allowed: false,
          message: `Subscription limit reached: The current plan (${college.plan}) allows a maximum of ${planLimits.branchLimit} branches. Please upgrade to a higher tier.`,
        };
      }
    } else if (resourceType === "department") {
      const departmentCount = college.departments?.length || 0;
      if (departmentCount >= planLimits.departmentLimit) {
        return {
          allowed: false,
          message: `Subscription limit reached: The current plan (${college.plan}) allows a maximum of ${planLimits.departmentLimit} departments. Please upgrade to a higher tier.`,
        };
      }
    }

    return { allowed: true };
  } catch (error: any) {
    return { allowed: false, message: error.message };
  }
}
