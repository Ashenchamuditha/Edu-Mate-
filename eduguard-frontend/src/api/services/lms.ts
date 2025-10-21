import api from '../config';
import { AxiosResponse } from 'axios';

export const getInvitations = (): Promise<AxiosResponse<any>> => {
    return api.get<any>(`/lms/invitations`);
};

export const getLecturers = (): Promise<AxiosResponse<any>> => {
    return api.get<any>(`/lms/lecturers`);
};

export const inviteLecturer =  (email: string): Promise<AxiosResponse<any>> => {
    return api.post<any>(`/lms/invite-lecturer`, { email });
}

export const getCourses = (): Promise<AxiosResponse<any>> => {
    return api.get<any>(`/course/get-all-courses`);
}

export const getMyCourses = (): Promise<AxiosResponse<any>> => {
    return api.get<any>(`/course/get-my-courses`);
}





