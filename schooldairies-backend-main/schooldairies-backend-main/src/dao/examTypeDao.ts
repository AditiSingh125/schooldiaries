import { ExamType } from "../../lib/models";

class ExamTypeDao {
  async create(data: any) {
    return ExamType.create(data);
  }

  async findOne(filter: any) {
    return ExamType.findOne(filter);
  }

  async find(filter: any) {
    return ExamType.find(filter);
  }

  async findById(id: any) {
    return ExamType.findById(id);
  }

  async updateById(id: any, data: any) {
    return ExamType.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async save(doc: any) {
    return doc.save();
  }
}

export default new ExamTypeDao();
