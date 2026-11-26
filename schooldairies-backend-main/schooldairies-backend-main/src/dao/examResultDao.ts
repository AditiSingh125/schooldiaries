import { ExamResult } from "../../lib/models";

class ExamResultDao {
  async create(data: any) {
    return ExamResult.create(data);
  }

  async findOne(filter: any) {
    return ExamResult.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = ExamResult.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return ExamResult.findById(id);
  }

  async updateById(id: any, data: any) {
    return ExamResult.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async findOneAndUpdate(filter: any, data: any) {
    return ExamResult.findOneAndUpdate(filter, { $set: data }, { returnDocument: "after", runValidators: true, upsert: true });
  }

  async deleteById(id: any) {
    return ExamResult.findByIdAndDelete(id);
  }

  async save(doc: any) {
    return doc.save();
  }

  async aggregate(pipeline: any[]) {
    return ExamResult.aggregate(pipeline);
  }
}

export default new ExamResultDao();
