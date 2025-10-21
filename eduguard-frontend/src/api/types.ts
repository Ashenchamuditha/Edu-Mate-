export interface LoginCredentials {
    username: string;
    password: string;
}

export interface User {
    user: any;
    id: number;
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
}

export interface StudentProfile {
    id: number;
    email: string;
    username: string;
    contactNo?: string;
    firstName: string;
    lastName: string;
    bio?: string;
    role: UserRole;
}

export interface StudentRegister {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    contactNo: string;
    role: string;
}

export interface AuthResponse {
    success: boolean;
    accessToken: string;
    refreshToken: string;
    id: number;
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
}
export enum UserRole {
    ADMIN = 'ADMIN',
    LECTURER = 'LECTURER',
    STUDENT = 'STUDENT',
}


export interface CourseModuleResponse {
    id: number;  // Changed from string to number
    moduleCode: string;
    name: string;
    studentGroup: StudentGroupResponse;  // Changed to include full StudentGroupResponse
    lecturer: LecturerResponse;  // Added lecturer
    pdfPaths: string[];  // Added pdfPaths
}

export interface Group {
  id?: string;
  name: string;
  emails: string[];
}

export interface Response {
    status: string;
}



export interface GenericAddOrUpdateResponse{
    success: boolean;
    message: string;
    id: any;
}

export interface GenericDeleteResponse{
    success: boolean;
    message: string;
}

export interface GenericResponse{
    success: boolean;
    message: string;
}

export interface InviteLecturerRequest{
    email: string;
}

export interface CourseRequestForm{
    moduleCode: string;
    name: string;
    studentGroupId: number;
    lecturerId: number;
}

export interface CourseRequest{
    moduleCode: string;
    name: string;
    studentGroupId: number;
    lecturerId: number;}

export interface LecturerResponse{
    id: number;
    email: string;
    firstName: string;
    lastName: string;
}

export interface StudentGroupResponse {
    id: number;
    name: string;
    students: StudentsGroupResponse[];  // Added students array
}



export interface CourseDetailsResponse {
  id: string;
  moduleCode: string;
  name: string;
  studentGroup?: { id: string; name: string; students?: StudentsGroupResponse[] };
  lecturer?: { id: string; firstName: string, lastName: string, email: string };
  pdfPaths: string[];
  chatHistory?: { sender: string; message: string; timestamp: string }[];
}

export interface StudentsGroupResponse {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
}

export interface ChatMessage {
  id: number;
  student_id: number;
  user_message: string;
  bot_response: string;
  timestamp: string;
  name: string;
    email: string;
}

export interface GroupedChats {
  [key: string]: ChatMessage[];
}

