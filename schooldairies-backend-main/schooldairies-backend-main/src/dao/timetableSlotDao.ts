import { TimetableSlot } from "../../lib/models";

class TimetableSlotDao {
  async create(data: any) {
    return TimetableSlot.create(data);
  }

  async findOne(filter: any) {
    return TimetableSlot.findOne(filter);
  }

  async findOneLean(filter: any) {
    return TimetableSlot.findOne(filter).lean();
  }

  async find(filter: any, populates: any[] = []) {
    let query = TimetableSlot.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any) {
    return TimetableSlot.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = TimetableSlot.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return TimetableSlot.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return TimetableSlot.findByIdAndDelete(id);
  }

  async insertMany(records: any[]) {
    return TimetableSlot.insertMany(records, { ordered: false });
  }
}

export default new TimetableSlotDao();
