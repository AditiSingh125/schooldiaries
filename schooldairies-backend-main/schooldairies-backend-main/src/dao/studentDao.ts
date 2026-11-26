import { Student } from "../../lib/models";

class StudentDao {
  async create(data: any) {
    return Student.create(data);
  }

  async findOne(filter: any) {
    return Student.findOne(filter);
  }

  async findOnePopulated(filter: any, populates: any[]) {
    let query = Student.findOne(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async find(filter: any, populates: any[] = []) {
    let query = Student.find(filter);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findPaginated(
    filter: any,
    options: { page: number; limit: number; sort: Record<string, 1 | -1>; projection?: any; lean?: boolean },
    populates: any[] = [],
  ) {
    let query = Student.find(filter, options.projection)
      .sort(options.sort)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit);
    if (options.lean !== false) {
      query = query.lean() as any;
    }
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    const [data, total] = await Promise.all([query, Student.countDocuments(filter)]);
    return { data, total };
  }

  async findById(id: any) {
    return Student.findById(id);
  }

  async findByIdPopulated(id: any, populates: any[]) {
    let query = Student.findById(id);
    populates.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return Student.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async updateByIdRaw(id: any, update: any) {
    return Student.findByIdAndUpdate(id, update, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Student.findByIdAndDelete(id);
  }

  async insertMany(records: any[]) {
    return Student.insertMany(records, { ordered: false });
  }

  async aggregate(pipeline: any[]) {
    return Student.aggregate(pipeline);
  }

  async countDocuments(filter: any) {
    return Student.countDocuments(filter);
  }
}

export default new StudentDao();
