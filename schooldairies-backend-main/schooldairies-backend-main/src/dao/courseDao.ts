import { Course } from "../../lib/models";

class CourseDao {
  async create(data: any) {
    return Course.create(data);
  }

  async findOne(filter: any) {
    return Course.findOne(filter);
  }

  async find(filter: any) {
    return Course.find(filter);
  }

  async findById(id: any) {
    return Course.findById(id);
  }

  async updateById(id: any, data: any) {
    return Course.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return Course.findByIdAndDelete(id);
  }

  async insertMany(records: any[]) {
    return Course.insertMany(records, { ordered: false });
  }
}

export default new CourseDao();
