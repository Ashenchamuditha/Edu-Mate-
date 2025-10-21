import { Response } from './../types';
import api from '../config';
import { AxiosResponse } from "axios";
import { ChatMessage } from '../types';

export interface ChatSendRequest {
    message: string;
}

export interface ChatRecieveResponse {
    chat_id: number;
    response: string;
}

export const sendChatMessage = (
    subjectId: number,
    request: ChatSendRequest
): Promise<AxiosResponse<ChatRecieveResponse>> => {
    return api.post<ChatRecieveResponse>(
        `/rag/chat/${subjectId}/send`,
        request
    );
}

export const getStudentChatHistory = (
    studentId : number,
    subjectId: number
): Promise<AxiosResponse<{ chat_histories: ChatMessage[] }>> => {
    return api.get(`/rag/student/${studentId}/chat/${subjectId}/history`);
}