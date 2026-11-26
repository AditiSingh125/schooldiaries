import { Billing } from "../../lib/models";

class BillingDao {
  async create(data: any) {
    return Billing.create(data);
  }

  async find(filter: any = {}) {
    return Billing.find(filter).populate("collegeId");
  }

  async findById(id: any) {
    return Billing.findById(id).populate("collegeId");
  }
}

export default new BillingDao();
