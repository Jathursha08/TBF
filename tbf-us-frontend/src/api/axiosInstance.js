import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT token to every request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tbf_token')
    if (token) {
      config.headers['Authorization'] = token
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Handle 401 globally — token expired or invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 400) {
      const msg = error.response?.data || ''
      if (typeof msg === 'string' && (msg.includes('Access denied') || msg.includes('Invalid token'))) {
        localStorage.removeItem('tbf_token')
        localStorage.removeItem('tbf_user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
