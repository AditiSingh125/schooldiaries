import mongoose from "mongoose";

export async function checkAttendanceLock(
  collegeId: string,
  date: Date | string,
  userId: string,
  userRole: string,
  classId?: string,
  timetableSlotId?: string
): Promise<{ allowed: boolean; reason?: string }> {
  // College Admin, central admin, or platform owner can bypass locks
  if (["college_admin", "collegeAdmin", "central_admin", "centralAdmin", "platform_owner", "platformOwner"].includes(userRole)) {
    return { allowed: true };
  }

  // Load College timezone
  let timezone = "Asia/Kolkata";
  try {
    const CollegeModel = mongoose.model("College");
    const college = await CollegeModel.findById(collegeId);
    if (college && college.timezone) {
      timezone = college.timezone;
    }
  } catch (err) {
    // Keep default Asia/Kolkata
  }

  // Get current date representation in college's timezone at UTC midnight
  const getLocalDateMidnight = (tz: string) => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    const parts = formatter.formatToParts(new Date());
    const year = Number(parts.find(p => p.type === "year")?.value);
    const month = Number(parts.find(p => p.type === "month")?.value);
    const day = Number(parts.find(p => p.type === "day")?.value);
    return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  };

  const getUTCMidnight = (dateInput: Date | string) => {
    let dateStr = "";
    if (dateInput instanceof Date) {
      dateStr = dateInput.toISOString().split("T")[0];
    } else if (typeof dateInput === "string") {
      dateStr = dateInput.split("T")[0];
    }
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  };

  const today = getLocalDateMidnight(timezone);
  const parsedDate = getUTCMidnight(date);

  const AttendanceSetting = mongoose.model("AttendanceSetting");
  const settings = await AttendanceSetting.findOne({ collegeId });
  if (!settings) {
    // Fallback default rules if no settings document exists yet:
    // No future dates, edit window limit of 7 days
    if (parsedDate > today) {
      return { allowed: false, reason: "Cannot log attendance for future dates." };
    }
    const diffTime = today.getTime() - parsedDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 7) {
      return { allowed: false, reason: "Attendance edit window (7 days) has expired." };
    }
    return { allowed: true };
  }

  if (!settings.enableAttendance) {
    return { allowed: false, reason: "Attendance recording has been disabled by the administration." };
  }

  // 1. Evaluate admin overrides first (Date, Class, or Faculty)
  if (settings.overrides && settings.overrides.length > 0) {
    const activeOverride = settings.overrides.find((ov: any) => {
      // Check expiration
      if (ov.expiresAt && new Date(ov.expiresAt) < new Date()) return false;
      
      if (ov.overrideType === "Date") {
        const getYYYYMMDD = (d: any) => {
          if (!d) return "";
          if (typeof d === "string") {
            const match = d.match(/^(\d{4}-\d{2}-\d{2})/);
            if (match) return match[1];
          }
          const dt = new Date(d);
          if (isNaN(dt.getTime())) return "";
          return dt.toISOString().split("T")[0];
        };
        return getYYYYMMDD(ov.targetId) === getYYYYMMDD(date) && ov.allowEdit;
      }
      if (ov.overrideType === "Class" && classId) {
        return ov.targetId === classId && ov.allowEdit;
      }
      if (ov.overrideType === "Faculty" && userId) {
        return ov.targetId === userId && ov.allowEdit;
      }
      return false;
    });

    if (activeOverride) {
      return { allowed: true };
    }
  }

  // 2. Future dates check
  if (!settings.allowFutureAttendance && parsedDate > today) {
    return { allowed: false, reason: "Future attendance marking is restricted." };
  }
  if (settings.allowFutureAttendance && settings.futureDaysLimit > 0 && parsedDate > today) {
    const diffTime = parsedDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > settings.futureDaysLimit) {
      return { allowed: false, reason: `Future attendance is capped at ${settings.futureDaysLimit} days in advance.` };
    }
  }

  // 3. Weekend check
  const dayOfWeek = parsedDate.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  if (isWeekend && !settings.allowWeekendAttendance) {
    let isScheduledForThisDay = false;
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const parsedDayName = dayNames[dayOfWeek];

    if (classId) {
      try {
        const ClassModel = mongoose.model("Class");
        const cls = await ClassModel.findById(classId);
        if (cls && cls.dayOfWeek?.toLowerCase() === parsedDayName.toLowerCase()) {
          isScheduledForThisDay = true;
        }
      } catch (err) {
        // Ignore and enforce lock
      }
    }
    if (timetableSlotId && !isScheduledForThisDay) {
      try {
        const TimetableSlotModel = mongoose.model("TimetableSlot");
        const slot = await TimetableSlotModel.findById(timetableSlotId);
        if (slot && slot.dayOfWeek?.toLowerCase() === parsedDayName.toLowerCase()) {
          isScheduledForThisDay = true;
        }
      } catch (err) {
        // Ignore and enforce lock
      }
    }

    if (!isScheduledForThisDay) {
      return { allowed: false, reason: "Attendance marking is restricted on weekends." };
    }
  }

  // 4. Month-end lock check
  if (settings.enableLock && settings.monthEndLock) {
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const targetMonth = parsedDate.getMonth();
    const targetYear = parsedDate.getFullYear();

    if (targetYear < currentYear || (targetYear === currentYear && targetMonth < currentMonth)) {
      return { allowed: false, reason: "Attendance editing is locked for previous months." };
    }
  }

  // 5. Lock after X days check
  if (settings.enableLock && settings.lockAfterDays > 0) {
    const diffTime = today.getTime() - parsedDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > settings.lockAfterDays) {
      return { allowed: false, reason: `Attendance editing is locked after ${settings.lockAfterDays} days.` };
    }
  }

  // 6. Past days limit check
  if (settings.enableLock) {
    if (!settings.allowPastAttendance && parsedDate < today) {
      return { allowed: false, reason: "Editing past attendance is restricted." };
    }
    if (settings.allowPastAttendance && settings.pastDaysLimit > 0 && parsedDate < today) {
      const diffTime = today.getTime() - parsedDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > settings.pastDaysLimit) {
        return { allowed: false, reason: `Past attendance modification limit is restricted to ${settings.pastDaysLimit} days.` };
      }
    }
  }

  return { allowed: true };
}
