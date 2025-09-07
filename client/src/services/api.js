import axios from 'axios';

// Use the environment variable or fallback to localhost:5000
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Bills API
export const getBills = () => {
  return api.get('/bills');
};

export const getBill = (id) => {
  return api.get(`/bills/${id}`);
};

export const createBill = (billData) => {
  return api.post('/bills', billData);
};

export const updateBill = (id, billData) => {
  return api.put(`/bills/${id}`, billData);
};

export const deleteBill = (id) => {
  return api.delete(`/bills/${id}`);
};

export const markBillAsPaid = (id) => {
  return api.put(`/bills/${id}/paid`);
};

// Chatbot API
export const sendChatbotMessage = (message) => {
  return api.post('/chatbot/message', { message });
};

export const getChatbotReminders = () => {
  return api.get('/chatbot/reminders');
};

export const sendEmailReminders = () => {
  return api.post('/chatbot/reminders/email');
};

export default api;