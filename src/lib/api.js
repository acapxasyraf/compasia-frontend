import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
    baseURL: apiUrl,
});

export const setAuthToken = (token) => {
    if (token) {
        localStorage.setItem('auth_token', token);
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
        localStorage.removeItem('auth_token');
        delete api.defaults.headers.common.Authorization;
    }
};

export const clearAuthToken = () => {
    setAuthToken(null);
};

export default api;
