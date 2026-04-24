import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ttt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ttt_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (body) => api.post('/auth/register', body),
  login: (body) => api.post('/auth/login', body),
  getMe: () => api.get('/auth/me'),
};

export const gameAPI = {
  create: (mode) => api.post('/game/create', { mode }),
  get: (id) => api.get(`/game/${id}`),
  move: (game_id, position) => api.post('/game/move', { game_id, position }),
  aiMove: (game_id) => api.post('/game/ai-move', { game_id }),
  history: (page = 1) => api.get(`/game/history?page=${page}`),
};

export default api;
