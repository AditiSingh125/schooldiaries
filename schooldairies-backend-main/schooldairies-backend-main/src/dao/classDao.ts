import { Class } from "../../lib/models";

class ClassDao {
  async create(data: any) {
    return Class.create(data);
  }

  async findOne(filter: any) {
    return Class.findOne(filter);
  }

  async find(filter: any, populates: any[] = []) {
    let query = Class.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Class.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Class.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Class.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async updateByIdRaw(id: any, update: any) {
    return Class.findByIdAndUpdate(id, update, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Class.findByIdAndDelete(id);
  }
}

export default new ClassDao();
