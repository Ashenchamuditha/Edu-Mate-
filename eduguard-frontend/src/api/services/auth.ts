import api from '../config';
import { AxiosResponse } from 'axios';
import { LoginCredentials, StudentRegister , AuthResponse } from '../types';

export const loginService = (credentials: LoginCredentials): Promise<AxiosResponse<AuthResponse>> => {
    return api.post<AuthResponse>('/auth/authenticate', credentials);
};

export const registerStudents = (student: StudentRegister): Promise<AxiosResponse<AuthResponse>> => {
    return api.post<AuthResponse>('/auth/register', student);
};

export const registerLecturer = (educator: any): Promise<AxiosResponse<AuthResponse>> => {
    return api.post<AuthResponse>('/auth/register', educator);
};
