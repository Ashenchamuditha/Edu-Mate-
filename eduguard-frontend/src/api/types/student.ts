import { UserRole } from "./auth";

export interface StudentProfile {
  email: string;
  username: string;
  contactNo?: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  bio?: string;
}
