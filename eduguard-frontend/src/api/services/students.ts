import api from '../config';
import { AxiosResponse } from 'axios';
import { StudentsGroupResponse } from '../types';

// Get all students
export const getStudents = (): Promise<AxiosResponse<any>> => {
  return api.get<StudentsGroupResponse>(`/student/search`);
};

// Get student's enrolled courses
export const getStudentCourses = (studentId: number): Promise<AxiosResponse<any>> => {
  return api.get<StudentsGroupResponse>(`/student/courses/${studentId}`);
};

// Get student profile
export const getStudentProfile = (): Promise<AxiosResponse<any>> => {
  return api.get('/student/profile');
};


