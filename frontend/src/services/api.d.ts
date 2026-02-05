// Type definitions for api.js

export interface UserData {
    name?: string;
    email: string;
    password?: string;
}

export interface AuthResponse {
    token: string;
    [key: string]: any;
}

export interface ChatSession {
    _id: string;
    title: string;
    updatedAt: string;
    messages: any[];
}

export interface ChatResponse {
    reply: string;
    sources?: string[];
    [key: string]: any;
}

export const register: (userData: UserData) => Promise<AuthResponse>;
export const login: (userData: UserData) => Promise<AuthResponse>;
export const getChats: () => Promise<ChatSession[]>;
export const getChatById: (id: string) => Promise<ChatSession>;
export const createChat: () => Promise<ChatSession>;
export const sendChat: (message: string, chatId?: string) => Promise<ChatResponse>;
