import { Notice } from "../../lib/models";

class NoticeDao {
  async create(data: any) {
    return Notice.create(data);
  }

  async findOne(filter: any) {
    return Notice.findOne(filter);
  }

  async find(filter: any, sort: any = {}) {
    return Notice.find(filter).sort(sort);
  }

  async findById(id: any) {
    return Notice.findById(id);
  }

  async updateById(id: any, data: any) {
    return Notice.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  }

  async deleteById(id: any) {
    return Notice.findByIdAndDelete(id);
  }
}

export default new NoticeDao();
