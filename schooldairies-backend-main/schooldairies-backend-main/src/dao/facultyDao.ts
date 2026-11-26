import { Faculty } from "../../lib/models";

class FacultyDao {
  async create(data: any) {
    return Faculty.create(data);
  }

  async findOne(filter: any) {
    return Faculty.findOne(filter);
  }

  async findOnePopulated(filter: any, populates: any[]) {
    let query = Faculty.findOne(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async find(filter: any, populates: any[] = []) {
    let query = Faculty.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Faculty.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Faculty.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Faculty.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return Faculty.findByIdAndDelete(id);
  }

  async insertMany(records: any[]) {
    return Faculty.insertMany(records, { ordered: false });
  }

  async aggregate(pipeline: any[]) {
    return Faculty.aggregate(pipeline);
  }
}

export default new FacultyDao();
