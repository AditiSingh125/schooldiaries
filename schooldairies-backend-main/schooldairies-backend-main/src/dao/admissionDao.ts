import { Admission } from "../../lib/models";

class AdmissionDao {
  async create(data: any) {
    return Admission.create(data);
  }

  async findOne(filter: any) {
    return Admission.findOne(filter);
  }

  async find(filter: any = {}, populates: any[] = []) {
    let query = Admission.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return Admission.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Admission.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Admission.findByIdAndUpdate(id, data, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return Admission.findByIdAndDelete(id);
  }
}

export default new AdmissionDao();
