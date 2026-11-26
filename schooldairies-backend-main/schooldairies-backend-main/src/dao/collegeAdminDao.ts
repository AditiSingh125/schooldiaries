import { CollegeAdmin } from "../../lib/models";

class CollegeAdminDao {
  async create(data: any) {
    return CollegeAdmin.create(data);
  }

  async findOne(filter: any) {
    return CollegeAdmin.findOne(filter);
  }

  async find(filter: any = {}, populates: any[] = []) {
    let query = CollegeAdmin.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return CollegeAdmin.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = CollegeAdmin.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return CollegeAdmin.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return CollegeAdmin.findByIdAndDelete(id);
  }
}

export default new CollegeAdminDao();
