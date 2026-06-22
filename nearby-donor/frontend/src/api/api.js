const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// API call helper
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('firebase_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API call failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  verify: (token) => apiCall('/auth/verify', {
    method: 'POST',
    body: JSON.stringify({ token })
  }),
  signup: (userData) => apiCall('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  getMe: () => apiCall('/auth/me'),
};

// Donor API
export const donorAPI = {
  getAll: (params = '') => apiCall(`/donors${params}`),
  getById: (uid) => apiCall(`/donors/${uid}`),
  register: (donorData) => apiCall('/donors/register', {
    method: 'POST',
    body: JSON.stringify(donorData)
  })
};

// User API
export const userAPI = {
  updateProfile: (data) => apiCall('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  getProfile: () => apiCall('/users/profile')
};

export default apiCall;