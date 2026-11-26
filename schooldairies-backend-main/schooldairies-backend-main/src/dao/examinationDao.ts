import { Examination } from "../../lib/models";

class ExaminationDao {
  async create(data: any) {
    return Examination.create(data);
  }

  async findOne(filter: any) {
    return Examination.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = Examination.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Examination.findById(id);
  }

  async updateById(id: any, data: any) {
    return Examination.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Examination.findByIdAndDelete(id);
  }

  async save(doc: any) {
    return doc.save();
  }

  async aggregate(pipeline: any[]) {
    return Examination.aggregate(pipeline);
  }
}

export default new ExaminationDao();
