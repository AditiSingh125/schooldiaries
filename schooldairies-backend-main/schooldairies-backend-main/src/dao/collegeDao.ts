import { College } from "../../lib/models";
import { accountStatus } from "../../lib/enums";

class CollegeDao {
  async create(data: any) {
    return College.create(data);
  }

  async findOne(filter: any) {
    return College.findOne(filter);
  }

  async find(filter: any = {}) {
    return College.find(filter);
  }

  async findById(id: any) {
    return College.findById(id);
  }

  async updateById(id: any, data: any) {
    return College.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: "after", runValidators: true }
    );
  }

  async archiveById(id: any) {
    return College.findByIdAndUpdate(
      id,
      { $set: { status: accountStatus.ARCHIVED } },
      { returnDocument: "after", runValidators: true }
    );
  }

  async deleteById(id: any) {
    return College.findByIdAndDelete(id);
  }
}

export default new CollegeDao();
