import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const bookAPI = {
  getBooks: (params) => api.get('/books', { params }),
  getBook: (id) => api.get(`/books/${id}`),
  searchBooks: (params) => api.get('/books/search/query', { params }),
  getTopRated: (params) => api.get('/books/top/rated', { params }),
  getPopular: (params) => api.get('/books/top/popular', { params }),
  getRecommendations: (data) => api.post('/books/recommend', data),
  getSimilar: (id, params) => api.get(`/books/similar/${id}`, { params }),
  getGenres: () => api.get('/books/categories/genres'),
  getBooksByGenre: (genre, params) => api.get(`/books/genre/${genre}`, { params }),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  trainModel: (data) => api.post('/admin/train-model', data),
  uploadDataset: (formData) => api.post('/admin/upload-dataset', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export default api;
