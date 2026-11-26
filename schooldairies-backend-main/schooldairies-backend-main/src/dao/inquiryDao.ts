import { Inquiry } from "../../lib/models";

class InquiryDao {
  async create(data: any) {
    return Inquiry.create(data);
  }

  async find(filter: any = {}) {
    return Inquiry.find(filter).sort({ createdAt: -1 });
  }

  async findById(id: any) {
    return Inquiry.findById(id);
  }

  async deleteById(id: any) {
    return Inquiry.findByIdAndDelete(id);
  }
}

export default new InquiryDao();
