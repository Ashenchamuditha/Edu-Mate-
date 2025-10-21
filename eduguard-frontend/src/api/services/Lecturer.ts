import { AxiosResponse } from 'axios';
import api from '../config';
import { CourseDetailsResponse, StudentsGroupResponse, ChatMessage } from '../types';
import { GenericAddOrUpdateResponse } from '../types';

export const removeLecturer = (
  lecturerId: number
): Promise<AxiosResponse<GenericAddOrUpdateResponse>> => {
  return api.put<GenericAddOrUpdateResponse>(
    `/lecturer/${lecturerId}/deleteLecturer`
  );
};

export const addStudentToGroup = (groupId: string, name : string, studentEmail: string[]) => {
  return api.put<GenericAddOrUpdateResponse>(
    `student/student-group/add-students`,
    {
      id: groupId,
      name: name,
      emails: studentEmail,
    }
  );
};

export const getEnrolledStudents = (
  groupId: string
): Promise<AxiosResponse<any>> => {
  return api.get<StudentsGroupResponse>(`student/student-group/${groupId}`);
};

export const removeStudentFromGroup = (
  groupId: string,
  name: string,
  studentEmail: string[]
): Promise<AxiosResponse<any>> => {
  return api.put<GenericAddOrUpdateResponse>(
    `student/student-group/remove-students`,
    {
      id: groupId,
      name: name,
      emails: studentEmail,
    }
  );
};

export const getCourseDetails = (
  courseId: number) : Promise<AxiosResponse<any>> => {
  return api.get<CourseDetailsResponse>(`/course/get-course/${courseId}`);
};

export const getCourseChatHistory = (
  courseId: number) : Promise<AxiosResponse<any>> => {
  return api.get<ChatMessage[]>(`/rag/chat-history/subject/${courseId}`);
};

export const uploadCourseFiles = (
  subjectId: number,
  files: File[]
): Promise<any> => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  formData.append('subjectId', String(subjectId));
  return api.post('/rag/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getSubjectProcessingStatus = (
  subjectId: number
): Promise<AxiosResponse<any>> => {
  return api.get(`/rag/subject/${subjectId}/processing-status`);
}

export const processSubject = (
  subjectId: number
): Promise<AxiosResponse<any>> => {
  return api.get(`/rag/subject/${subjectId}/process`);
}

export const deleteCourse = (
  courseId: number
): Promise<any> => {
  return api.delete(`/course/${courseId}`);
};

