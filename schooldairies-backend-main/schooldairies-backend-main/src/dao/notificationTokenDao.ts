import { NotificationToken } from "../../lib/models/NotificationTokenModel";
import { TypesObjectId } from "../../lib/schemas";

class NotificationTokenDao {
  async registerToken(userId: TypesObjectId | string, token: string, deviceType?: string) {
    return NotificationToken.findOneAndUpdate(
      { token },
      { userId, token, deviceType },
      { upsert: true, returnDocument: "after" }
    );
  }

  async unregisterToken(token: string) {
    return NotificationToken.deleteOne({ token });
  }

  async unregisterTokens(tokens: string[]) {
    if (!tokens.length) return { deletedCount: 0 };
    return NotificationToken.deleteMany({ token: { $in: tokens } });
  }

  async getTokensByUserId(userId: TypesObjectId | string) {
    return NotificationToken.find({ userId });
  }

  async getTokensByUserIds(userIds: (TypesObjectId | string)[]) {
    return NotificationToken.find({ userId: { $in: userIds } });
  }

  async getAllTokens() {
    return NotificationToken.find();
  }
}

export default new NotificationTokenDao();
