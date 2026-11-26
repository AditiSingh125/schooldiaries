import { AssignmentSubmission } from "../../lib/models";

class AssignmentSubmissionDao {
  async create(data: any) {
    return AssignmentSubmission.create(data);
  }

  async findOne(filter: any, populate: any[] = []) {
    let query = AssignmentSubmission.findOne(filter);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async find(filter: any, sort: any = {}, populate: any[] = []) {
    let query = AssignmentSubmission.find(filter).sort(sort);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async findById(id: any, populate: any[] = []) {
    let query = AssignmentSubmission.findById(id);
    populate.forEach((p) => {
      query = query.populate(p) as any;
    });
    return query;
  }

  async updateById(id: any, data: any) {
    return AssignmentSubmission.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async updateRaw(filter: any, update: any) {
    return AssignmentSubmission.updateMany(filter, update);
  }

  async findOneAndUpdate(filter: any, update: any, options: any = { returnDocument: "after", upsert: true, new: true }) {
    return AssignmentSubmission.findOneAndUpdate(filter, update, options);
  }

  async deleteById(id: any) {
    return AssignmentSubmission.findByIdAndDelete(id);
  }

  async count(filter: any) {
    return AssignmentSubmission.countDocuments(filter);
  }
}

export default new AssignmentSubmissionDao();
