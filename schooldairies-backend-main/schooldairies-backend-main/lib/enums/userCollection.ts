import { Role } from "./role.enum";

export enum UserCollection {
  USERS = "users",
  COLLEGE_ADMIN = "collegeadmins",
  FACULTY = "faculties",
  STUDENT = "students",
  SCHOOL_ADMIN = "schoolAdmins",
}

const userCollections: Record<Role, UserCollection> = {
  [Role.CENTRAL_ADMIN]: UserCollection.USERS,
  [Role.COLLEGE_ADMIN]: UserCollection.COLLEGE_ADMIN,
  [Role.FACULTY]: UserCollection.FACULTY,
  [Role.STUDENT]: UserCollection.STUDENT,
  [Role.SCHOOL_ADMIN]: UserCollection.SCHOOL_ADMIN,
  [Role.PARENT]: UserCollection.STUDENT,
  [Role.ACCOUNTANT]: UserCollection.USERS,
};

const getUserCollection = (role: Role): UserCollection => userCollections[role];

export { getUserCollection, userCollections };
