const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const mlClient = axios.create({
  baseURL: ML_SERVICE_URL,
});

// Add a response interceptor for unified error handling
mlClient.interceptors.response.use(
  response => response,
  error => {
    console.error('ML Service Error:', error.response?.data || error.message);
    const apiError = new Error(error.response?.data?.detail || 'ML Service communication error');
    apiError.status = error.response?.status || 500;
    return Promise.reject(apiError);
  }
);

module.exports = mlClient;
