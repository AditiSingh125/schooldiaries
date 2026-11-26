import { Subject } from "../../lib/models";

class SubjectDao {
  async create(data: any) {
    return Subject.create(data);
  }

  async findOne(filter: any) {
    return Subject.findOne(filter);
  }

  async findOneLean(filter: any) {
    return Subject.findOne(filter).lean();
  }

  async findOnePopulated(filter: any, populates: any[]) {
    let query = Subject.findOne(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findOnePopulatedLean(filter: any, populates: any[]) {
    let query = Subject.findOne(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query.lean();
  }

  async find(filter: any, populates: any[] = []) {
    let query = Subject.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findSelect(filter: any, fields: string) {
    return Subject.find(filter).select(fields);
  }

  async findById(id: any) {
    return Subject.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Subject.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Subject.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Subject.findByIdAndDelete(id);
  }

  async insertMany(records: any[]) {
    return Subject.insertMany(records, { ordered: false });
  }
}

export default new SubjectDao();
