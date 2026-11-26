import { Marks } from "../../lib/models";

class MarksDao {
  async create(data: any) {
    return Marks.create(data);
  }

  async findOne(filter: any) {
    return Marks.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = Marks.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Marks.findById(id);
  }

  async updateById(id: any, data: any) {
    return Marks.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async findOneAndUpdate(filter: any, data: any) {
    return Marks.findOneAndUpdate(filter, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return Marks.findByIdAndDelete(id);
  }

  async save(doc: any) {
    return doc.save();
  }

  async aggregate(pipeline: any[]) {
    return Marks.aggregate(pipeline);
  }
}

export default new MarksDao();
