import api from '../api/axiosInstance';
import {ChatMessage} from "../interfaces/iChatMessage";
import {Profile} from "../interfaces/iProfile";

export interface ChatRequest {
    history: ChatMessage[];
}

export interface ChatResponse {
    reply: string;
    profiles?: Profile[]; 
}

export const aiService = {
    sendMessage: (history: ChatMessage[]) =>
        api.post<ChatResponse>('/AiChat/message', { history }),
};