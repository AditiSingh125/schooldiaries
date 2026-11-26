import { User } from "../../lib/models";
import { TypesObjectId } from "../../lib/schemas";

class authDao {
  async register(data: object) {
    return User.create(data);
  }

  async findByemail(email: string) {
    return User.findOne({ email: email.toLowerCase() }).select("+active +password");
  }

  async findById(id: TypesObjectId | string) {
    return User.findOne({ _id: id }).select("+password");
  }

  async lockUser(id: TypesObjectId | string) {
    const lockUntil = new Date(Date.now() + 5 * 60 * 1000);
    return User.findOneAndUpdate(
      { _id: id },
      {
        $set: {
          islocked: true,
          attempt: 0,
          lockedUntil: lockUntil,
        },
      },
      {
        returnDocument: "after",
      }
    );
  }

  async updateUser(id: TypesObjectId | string, data: object) {
    return User.findOneAndUpdate(
      { _id: id },
      { $set: data },
      {
        returnDocument: "after",
      }
    );
  }
}

export default new authDao();
