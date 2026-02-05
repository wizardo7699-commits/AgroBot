import axios from 'axios';

// Assuming Backend runs on port 5000
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const login = async (userData) => {
    const response = await api.post('/auth/login', userData);
    return response.data;
};

// Chat History & Messaging
export const getChats = async () => {
    const response = await api.get('/chat');
    return response.data;
};

export const getChatById = async (id) => {
    const response = await api.get(`/chat/${id}`);
    return response.data;
};

export const createChat = async () => {
    const response = await api.post('/chat/new');
    return response.data;
};

export const deleteChat = async (id) => {
    const response = await api.delete(`/chat/${id}`);
    return response.data;
};

export const sendChat = async (message, chatId) => {
    try {
        const url = chatId ? `/chat/${chatId}/message` : '/chat/new/message';
        const response = await api.post(url, { message });
        return response.data;
    } catch (error) {
        console.error("API call failed:", error);
        throw error;
    }
};
