import { Attendance } from "../../lib/models";

class AttendanceDao {
  async create(data: any) {
    return Attendance.create(data);
  }

  async findOne(filter: any) {
    return Attendance.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = Attendance.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Attendance.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Attendance.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Attendance.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Attendance.findByIdAndDelete(id);
  }

  async deleteMany(filter: any) {
    return Attendance.deleteMany(filter);
  }

  async insertMany(records: any[]) {
    return Attendance.insertMany(records);
  }

  async aggregate(pipeline: any[]) {
    return Attendance.aggregate(pipeline);
  }
}

export default new AttendanceDao();
