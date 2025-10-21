export interface CourseModuleResponse {
  id: number;
  moduleCode: string;
  name: string;
  studentGroup?: {
    id: number;
    name: string;
    students?: StudentsGroupResponse[];
  };
  lecturer?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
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
  name?: string;
}
