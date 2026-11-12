import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for injecting JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('trio_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      // Only clear if on protected actions
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  getMe: () => api.get('/api/auth/me'),
};

export const movieApi = {
  getMovies: (params) => api.get('/api/movies', { params }),
  getMovieById: (id) => api.get(`/api/movies/${id}`),
  getNowShowing: () => api.get('/api/movies/now-showing'),
  getComingSoon: () => api.get('/api/movies/coming-soon'),
  searchMovies: (query) => api.get(`/api/movies/search?q=${encodeURIComponent(query)}`),
  createMovie: (data) => api.post('/api/movies', data),
  updateMovie: (id, data) => api.put(`/api/movies/${id}`, data),
  deleteMovie: (id) => api.delete(`/api/movies/${id}`),
};

export const showApi = {
  getCinemas: (params) => api.get('/api/cinemas', { params }),
  getCinemaById: (id) => api.get(`/api/cinemas/${id}`),
  getCinemaScreens: (id) => api.get(`/api/cinemas/${id}/screens`),
  createCinema: (data) => api.post('/api/cinemas', data),
  updateCinema: (id, data) => api.put(`/api/cinemas/${id}`, data),
  deleteCinema: (id) => api.delete(`/api/cinemas/${id}`),

  getShows: (params) => api.get('/api/shows', { params }),
  getShowById: (id) => api.get(`/api/shows/${id}`),
  getShowSeats: (id) => api.get(`/api/shows/${id}/seats`),
  createShow: (data) => api.post('/api/shows', data),
  updateShow: (id, data) => api.put(`/api/shows/${id}`, data),
  deleteShow: (id) => api.delete(`/api/shows/${id}`),
};

export const bookingApi = {
  holdSeats: (data) => api.post('/api/bookings/holds', data),
  createBooking: (data) => api.post('/api/bookings', data),
  confirmBooking: (id, data) => api.post(`/api/bookings/${id}/confirm`, data),
  cancelBooking: (id) => api.post(`/api/bookings/${id}/cancel`),
  getMyBookings: () => api.get('/api/bookings/my'),
  getBookingById: (id) => api.get(`/api/bookings/${id}`),
  getDigitalTicket: (id) => api.get(`/api/bookings/${id}/ticket`),
  getAdminStats: () => api.get('/api/bookings/admin/stats'),
  getAllBookings: () => api.get('/api/bookings/admin/all'),
};

export const userApi = {
  getAllUsers: () => api.get('/api/users'),
  updateUserRole: (id, role) => api.put(`/api/users/${id}/role`, { role }),
  assignCinema: (id, cinemaId) => api.put(`/api/users/${id}/assign-cinema`, { cinemaId }),
};

export default api;
