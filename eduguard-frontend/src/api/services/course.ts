import api from '../config';
import { AxiosResponse } from 'axios';
import { GenericAddOrUpdateResponse, CourseRequest } from '../types';


export const saveCourseInformation = (courseRequest: CourseRequest): Promise<AxiosResponse<GenericAddOrUpdateResponse>> => {
    return api.post<GenericAddOrUpdateResponse>('/course/create-course', courseRequest);
}

export const saveMyCourseInformation = (courseRequest: CourseRequest): Promise<AxiosResponse<GenericAddOrUpdateResponse>> => {
    return api.post<GenericAddOrUpdateResponse>('/course/create-my-course', courseRequest);
}


