import { Assignment } from "../../lib/models";

class AssignmentDao {
  async create(data: any) {
    return Assignment.create(data);
  }

  async findOne(filter: any, populate: any[] = []) {
    let query = Assignment.findOne(filter);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async find(filter: any, sort: any = {}, populate: any[] = []) {
    let query = Assignment.find(filter).sort(sort);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any, populate: any[] = []) {
    let query = Assignment.findById(id);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Assignment.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async updateRawById(id: any, update: any) {
    return Assignment.findByIdAndUpdate(id, update, { returnDocument: "after" });
  }

  async updateRaw(filter: any, update: any) {
    return Assignment.updateMany(filter, update);
  }

  async deleteById(id: any) {
    return Assignment.findByIdAndDelete(id);
  }

  async count(filter: any) {
    return Assignment.countDocuments(filter);
  }
}

export default new AssignmentDao();
