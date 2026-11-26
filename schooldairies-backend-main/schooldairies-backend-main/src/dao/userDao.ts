import { User } from "../../lib/models";

class UserDao {
  async createUser(data: any) {
    return User.create(data);
  }

  async findByEmail(email: string) {
    return User.findOne({ email: email.toLowerCase() });
  }

  async findByEmailWithPassword(email: string) {
    return User.findOne({ email: email.toLowerCase() }).select("+password");
  }

  async findById(id: any) {
    return User.findById(id);
  }

  async findByIdWithPassword(id: any) {
    return User.findById(id).select("+password");
  }

  async findByIdIncludingInactive(id: any) {
    return User.findOne({ _id: id }).select("+active");
  }

  async updateById(id: any, data: any) {
    return User.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after", runValidators: true });
  }

  async deleteById(id: any) {
    return User.findByIdAndDelete(id);
  }

  async findOne(filter: any) {
    return User.findOne(filter);
  }

  async findOneWithFields(filter: any, fields: string) {
    return User.findOne(filter).select(fields);
  }
}

export default new UserDao();
