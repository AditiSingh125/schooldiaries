import { ClassAttendanceSession } from "../../lib/models";

class ClassAttendanceSessionDao {
  async create(data: any) {
    return ClassAttendanceSession.create(data);
  }

  async findOne(filter: any) {
    return ClassAttendanceSession.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = ClassAttendanceSession.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return ClassAttendanceSession.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = ClassAttendanceSession.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return ClassAttendanceSession.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: "after" }
    );
  }

  async deleteById(id: any) {
    return ClassAttendanceSession.findByIdAndDelete(id);
  }

  async deleteMany(filter: any) {
    return ClassAttendanceSession.deleteMany(filter);
  }
}

export default new ClassAttendanceSessionDao();
