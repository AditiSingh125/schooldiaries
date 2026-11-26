import { SupportTicket } from "../../lib/models";

class SupportTicketDao {
  async create(data: any) {
    return SupportTicket.create(data);
  }

  async find(filter: any = {}) {
    return SupportTicket.find(filter);
  }

  async findById(id: any) {
    return SupportTicket.findById(id);
  }

  async updateById(id: any, data: any) {
    return SupportTicket.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: "after", runValidators: true }
    );
  }

  async deleteById(id: any) {
    return SupportTicket.findByIdAndDelete(id);
  }
}

export default new SupportTicketDao();
