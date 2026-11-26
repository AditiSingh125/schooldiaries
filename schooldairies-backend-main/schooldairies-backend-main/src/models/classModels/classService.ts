import { Request, Response, NextFunction } from "express";
import classDao from "../../dao/classDao";
import facultyDao from "../../dao/facultyDao";
import courseDao from "../../dao/courseDao";
import studentDao from "../../dao/studentDao";

class ClassService {
  async createClass(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        course,
        assignedTeacherId,
        academicYear,
        subject,
        subjectCode: bodySubjectCode,
        subjectName: bodySubjectName,
        className,
        section,
        semester,
        classType,
        recurrenceType,
        dayOfWeek,
        date,
        startTime,
        endTime,
        room,
        building,
        remarks,
      } = req.body;

      const collegeId = req.collegeId;
      const branchId = req.branchId;

      if (!collegeId && !branchId) {
        return res.status(400).json({ success: false, message: "Institution context (College ID or Branch ID) not found in request" });
      }

      // Check Course exists and fetch courseName
      const existingCourse = await courseDao.findOne({
        _id: course,
        entityId: branchId || collegeId,
      });
      if (!existingCourse) {
        return res.status(400).json({ success: false, message: "Course not found in this institution" });
      }

      // Check Faculty exists and fetch teacherName
      const existingFaculty = await facultyDao.findOne({
        _id: assignedTeacherId,
        $or: [
          { schoolId: branchId },
          { collegeId: collegeId },
        ],
      });
      if (!existingFaculty) {
        return res.status(400).json({ success: false, message: "Faculty not found in this institution" });
      }

      // Resolve subjectCode and subjectName
      let finalSubjectCode = bodySubjectCode;
      let finalSubjectName = bodySubjectName;

      if (subject) {
        const courseSubjects = existingCourse.subjects || [];
        const existingSubject = courseSubjects.find(
          (sub: any) => sub.code === subject || sub.name === subject
        );
        if (!existingSubject) {
          return res.status(400).json({ success: false, message: "Subject not found in this course" });
        }
        finalSubjectCode = existingSubject.code;
        finalSubjectName = existingSubject.name;
      }

      if (!finalSubjectCode || !finalSubjectName) {
        return res.status(400).json({
          success: false,
          message: "Either a valid subject ID must be provided, or subjectCode and subjectName must be set directly",
        });
      }

      const newClass = await classDao.create({
        schoolId: branchId ? branchId : undefined,
        schoolKey: branchId ? (req.user?.schoolKey || undefined) : undefined,
        collegeId: collegeId ? collegeId : undefined,
        collegeKey: collegeId ? (req.user?.collegeKey || undefined) : undefined,
        createdBy: req.user.id,
        course,
        courseName: existingCourse.courseName,
        subjectCode: finalSubjectCode,
        subjectName: finalSubjectName,
        assignedTeacherId,
        teacherName: existingFaculty.name,
        className,
        section,
        semester,
        academicYear,
        classType,
        recurrenceType,
        dayOfWeek,
        date,
        startTime,
        endTime,
        room,
        building,
        remarks,
      });

      return res.status(201).json({
        success: true,
        message: "Class created successfully",
        data: newClass,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ success: false, message: err.message || "Internal Server Error" });
    }
  }

  async getAllClasses(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const branchId = req.branchId;
      const filter: any = {};

      if (branchId) {
        filter.schoolId = branchId;
      } else {
        filter.collegeId = collegeId;
      }

      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty) {
          return res.status(404).json({ success: false, message: "Faculty profile not found" });
        }
        filter.assignedTeacherId = faculty._id;
      }

      const classes = await classDao.find(filter, [
        { path: "course", select: "courseName courseCode" },
        { path: "assignedTeacherId", select: "name employeeCode" },
      ]);

      const classesWithStudents = await Promise.all(
        classes.map(async (classItem: any) => {
          const studentFilter: any = {
            course: classItem.course,
            section: classItem.section,
            currentSemester: classItem.semester,
          };
          if (classItem.schoolId) {
            studentFilter.$or = [
              { schoolId: classItem.schoolId },
              { school: classItem.schoolId }
            ];
          } else if (classItem.collegeId) {
            studentFilter.$or = [
              { collegeId: classItem.collegeId },
              { college: classItem.collegeId }
            ];
          }

          const students = await studentDao.find(studentFilter, [{ path: "user" }]);

          return {
            ...classItem.toObject(),
            students: students.map((student: any) => ({
              _id: student._id,
              registrationNumber: student.registrationNumber || student.studentCode,
              course: student.course,
              section: student.section,
              username: student.user?.username || "",
              name: student.name,
            })),
          };
        })
      );

      return res.status(200).json({ success: true, data: classesWithStudents });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getClassById(req: Request, res: Response, next: NextFunction) {
    try {
      const classItem = await classDao.findByIdPopulated(req.params.id, [
        { path: "course", select: "courseName courseCode" },
        { path: "assignedTeacherId", select: "name employeeCode" },
      ]);

      if (!classItem) {
        return res.status(404).json({ success: false, message: "Class not found" });
      }

      // Tenant isolation check
      const userEntityId = req.branchId || req.collegeId;
      const classEntityId = classItem.schoolId?.toString() || classItem.collegeId?.toString();
      if (classEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      return res.status(200).json({ success: true, data: classItem });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getClassesByFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const facultyParam = req.params.facultyId;
      let facultyDoc;

      if (facultyParam === "me") {
        facultyDoc = await facultyDao.findOne({ user: req.user.id });
      } else {
        // Try finding by Faculty profile ID first
        facultyDoc = await facultyDao.findById(facultyParam);
        if (!facultyDoc) {
          // Try finding by User ID
          facultyDoc = await facultyDao.findOne({ user: facultyParam });
        }
      }

      if (!facultyDoc) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      const userEntityId = req.branchId || req.collegeId;
      const filter: any = { assignedTeacherId: facultyDoc._id };

      if (req.branchId) {
        filter.schoolId = req.branchId;
      } else {
        filter.collegeId = req.collegeId;
      }

      const classes = await classDao.find(filter, [
        { path: "course", select: "courseName courseCode" },
        { path: "assignedTeacherId", select: "name employeeCode" },
      ]);

      const classesWithStudents = await Promise.all(
        classes.map(async (classItem: any) => {
          const studentFilter: any = {
            course: classItem.course,
            section: classItem.section,
            currentSemester: classItem.semester,
          };
          if (classItem.schoolId) {
            studentFilter.$or = [
              { schoolId: classItem.schoolId },
              { school: classItem.schoolId }
            ];
          } else if (classItem.collegeId) {
            studentFilter.$or = [
              { collegeId: classItem.collegeId },
              { college: classItem.collegeId }
            ];
          }

          const students = await studentDao.find(studentFilter, [{ path: "user" }]);

          return {
            ...classItem.toObject(),
            students: students.map((student: any) => ({
              _id: student._id,
              registrationNumber: student.registrationNumber || student.studentCode,
              course: student.course,
              section: student.section,
              username: student.user?.username || "",
              name: student.name,
            })),
          };
        })
      );

      return res.status(200).json({ success: true, data: classesWithStudents });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateClass(req: Request, res: Response, next: NextFunction) {
    try {
      const classItem = await classDao.findById(req.params.id);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Class not found" });
      }

      // Tenant isolation check
      const userEntityId = req.branchId || req.collegeId;
      const classEntityId = classItem.schoolId?.toString() || classItem.collegeId?.toString();
      if (classEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      const {
        course,
        assignedTeacherId,
        academicYear,
        subject,
        subjectCode,
        subjectName,
        className,
        section,
        semester,
        classType,
        recurrenceType,
        dayOfWeek,
        date,
        startTime,
        endTime,
        room,
        building,
        remarks,
        status,
        cancelledReason,
      } = req.body;

      const updates: any = {};
      if (academicYear !== undefined) updates.academicYear = academicYear;
      if (className !== undefined) updates.className = className;
      if (section !== undefined) updates.section = section;
      if (semester !== undefined) updates.semester = semester;
      if (classType !== undefined) updates.classType = classType;
      if (recurrenceType !== undefined) updates.recurrenceType = recurrenceType;
      if (dayOfWeek !== undefined) updates.dayOfWeek = dayOfWeek;
      if (date !== undefined) updates.date = date;
      if (startTime !== undefined) updates.startTime = startTime;
      if (endTime !== undefined) updates.endTime = endTime;
      if (room !== undefined) updates.room = room;
      if (building !== undefined) updates.building = building;
      if (remarks !== undefined) updates.remarks = remarks;
      if (status !== undefined) updates.status = status;
      if (cancelledReason !== undefined) updates.cancelledReason = cancelledReason;

      if (course) {
        const existingCourse = await courseDao.findOne({ _id: course, entityId: userEntityId });
        if (!existingCourse) {
          return res.status(400).json({ success: false, message: "Course not found in this institution" });
        }
        updates.course = course;
        updates.courseName = existingCourse.courseName;
      }

      if (assignedTeacherId) {
        const existingFaculty = await facultyDao.findOne({
          _id: assignedTeacherId,
          $or: [{ schoolId: userEntityId }, { collegeId: userEntityId }],
        });
        if (!existingFaculty) {
          return res.status(400).json({ success: false, message: "Faculty not found in this institution" });
        }
        updates.assignedTeacherId = assignedTeacherId;
        updates.teacherName = existingFaculty.name;
      }

      if (subject) {
        const courseIdToUse = course || classItem.course;
        const courseDoc = await courseDao.findOne({
          _id: courseIdToUse,
          entityId: userEntityId,
        });
        if (!courseDoc) {
          return res.status(400).json({ success: false, message: "Course not found in this institution" });
        }
        const courseSubjects = courseDoc.subjects || [];
        const existingSubject = courseSubjects.find(
          (sub: any) => sub.code === subject || sub.name === subject
        );
        if (!existingSubject) {
          return res.status(400).json({ success: false, message: "Subject not found in this course" });
        }
        updates.subjectCode = existingSubject.code;
        updates.subjectName = existingSubject.name;
      } else {
        if (subjectCode !== undefined) updates.subjectCode = subjectCode;
        if (subjectName !== undefined) updates.subjectName = subjectName;
      }

      const updated = await classDao.updateById(req.params.id, updates);
      return res.status(200).json({
        success: true,
        message: "Class updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteClass(req: Request, res: Response, next: NextFunction) {
    try {
      const classItem = await classDao.findById(req.params.id);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Class not found" });
      }

      // Tenant isolation check
      const userEntityId = req.branchId || req.collegeId;
      const classEntityId = classItem.schoolId?.toString() || classItem.collegeId?.toString();
      if (classEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      await classDao.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Class deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getStudentsForClass(req: Request, res: Response, next: NextFunction) {
    try {
      const classId = req.params.id;
      const classItem = await classDao.findById(classId);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Class not found" });
      }

      const userEntityId = req.branchId || req.collegeId;
      const classEntityId = classItem.schoolId?.toString() || classItem.collegeId?.toString();
      if (classEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // If logged in user is faculty, ensure they are the assigned teacher for this class
      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty || (
          classItem.assignedTeacherId.toString() !== faculty._id.toString() &&
          classItem.assignedTeacherId.toString() !== faculty.user?.toString()
        )) {
          return res.status(403).json({
            success: false,
            message: "Unauthorized: You can only view students for your assigned class",
          });
        }
      }

      // Fetch all students in the same course, semester, and section
      const studentFilter: any = {
        course: classItem.course,
        section: classItem.section,
        currentSemester: classItem.semester,
      };
      if (classItem.schoolId) {
        studentFilter.$or = [
          { schoolId: classItem.schoolId },
          { school: classItem.schoolId }
        ];
      } else if (classItem.collegeId) {
        studentFilter.$or = [
          { collegeId: classItem.collegeId },
          { college: classItem.collegeId }
        ];
      }

      const students = await studentDao.find(studentFilter, ["user"]);

      const formattedStudents = students.map((student: any) => ({
        _id: student._id,
        name: student.name,
        rollNumber: student.rollNumber || student.studentCode || "",
        registrationNumber: student.registrationNumber || student.rollNumber || "",
        email: student.user?.email || student.email || "",
        section: student.section,
        semester: student.currentSemester,
        status: "Absent", // default to Absent as requested
      }));

      return res.status(200).json({
        success: true,
        results: formattedStudents.length,
        data: formattedStudents,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new ClassService();
