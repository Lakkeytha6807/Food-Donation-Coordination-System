import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach JWT Bearer token on every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/invalid tokens (401) cleanly across protected pages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/login') && !url.includes('/register')) {
        localStorage.removeItem('token');
        window.dispatchEvent(new Event('auth:expired'));
      }
    }
    return Promise.reject(error);
  }
);

// ---------- Authentication ----------
export const registerUser = (payload) => api.post('/register', payload);
export const loginUser = (payload) => api.post('/login', payload);

// ---------- Donor APIs ----------
export const addFoodDonation = (payload) => api.post('/donations', payload);
export const getDonorDonations = (donorId) => api.get(`/myDonations/${donorId}`);
export const editFoodDonation = (donationId, payload) =>
  api.put(`/editDonations/${donationId}`, payload);
export const deleteFoodDonation = (donationId) =>
  api.delete(`/deleteDonations/${donationId}`);
export const getDonorRequests = (donorId) => api.get(`/requests/${donorId}`);
export const updateRequestStatus = (requestId, status) =>
  api.patch(`/updateRequest/${requestId}`, { status });
export const updateTrackingStatus = (requestId, trackingStatus) =>
  api.patch(`/updateTracking/${requestId}`, { trackingStatus });

// ---------- Receiver APIs ----------
export const getAvailableDonations = () => api.get('/availableDonations');
export const createFoodRequest = (payload) => api.post('/addrequest', payload);
export const getReceiverRequests = (receiverId) =>
  api.get(`/myRequests/${receiverId}`);
export const trackReceiverRequests = (receiverId) =>
  api.get(`/trackRequests/${receiverId}`);

export default api;
