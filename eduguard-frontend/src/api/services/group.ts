import api from "../config";
import { AxiosResponse } from "axios";

interface Group {
    name: string;
    emails: string[];
}

export const createGroup = (group: Group): Promise<AxiosResponse> => {
    return api.post(`/student/student-group`, group);
};

export const getGroups = (): Promise<AxiosResponse> => {
    
    return api.get(`/student/student-group`);
};

export const deleteGroup = (groupId:number): Promise<AxiosResponse> => {
    return api.delete(`/student/student-group/${groupId}`);
};

export const updateGroup = (groupId:number, groupName:string): Promise<AxiosResponse> => {
    return api.put(`/student/student-group/update-name`, 
        {
            id: groupId,
            groupName: groupName
        }
    );
};

