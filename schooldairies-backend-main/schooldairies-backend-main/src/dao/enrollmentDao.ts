import { Enrollment } from "../../lib/models";

class EnrollmentDao {
  async create(data: any) {
    return Enrollment.create(data);
  }

  async findOne(filter: any) {
    return Enrollment.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = Enrollment.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Enrollment.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Enrollment.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Enrollment.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Enrollment.findByIdAndDelete(id);
  }
}

export default new EnrollmentDao();
