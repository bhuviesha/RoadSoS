import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE_URL, timeout: 15000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('roadsos_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('roadsos_token')
      localStorage.removeItem('roadsos_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

export const contactsAPI = {
  list:   ()           => api.get('/api/contacts'),
  create: (data)       => api.post('/api/contacts', data),
  update: (id, data)   => api.put(`/api/contacts/${id}`, data),
  delete: (id)         => api.delete(`/api/contacts/${id}`),
}

export const reportsAPI = {
  list:   ()         => api.get('/api/reports'),
  get:    (id)       => api.get(`/api/reports/${id}`),
  create: (formData) => api.post('/api/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id)       => api.delete(`/api/reports/${id}`),
}

export const emergencyAPI = {
  sos:            (data)       => api.post('/api/emergency/sos', data),
  victimAlert:    (data)       => api.post('/api/emergency/victim-alert', data),
  aiAgent:        (data)       => api.post('/api/emergency/ai-agent', data, { timeout: 130000 }),
  nearbyServices: (lat, lng)   => api.get(`/api/emergency/nearby-services?lat=${lat}&lng=${lng}`),
}

export const notificationsAPI = {
  list: () => api.get('/api/notifications'),
}
