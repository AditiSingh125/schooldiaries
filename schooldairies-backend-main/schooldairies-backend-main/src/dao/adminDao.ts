import { CollegeAdmin } from "../../lib/models";
import { accountStatus } from "../../lib/enums";

class adminDao {
  async createAdmin(data: {
    accountId: string;
    collegeId: string;
    collegeCode: string;
    collegeKey: string;
    name: string;
    email: string;
    phone: string;
    alternatePhone?: string;
    designation: string;
    profilePhoto?: string;
    status?: accountStatus;
  }) {
    return CollegeAdmin.create(data);
  }
}

export default new adminDao();
