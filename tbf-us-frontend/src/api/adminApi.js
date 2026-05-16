import api from './axiosInstance'

// POST /auth/admin/login
export const adminLogin = (data) => api.post('/auth/admin/login', data)

// GET /auth/admin/pending
export const getPendingUsers = (token) =>
  api.get('/auth/admin/pending', { headers: { Authorization: token } })

// GET /auth/admin/users
export const getAllUsers = (token) =>
  api.get('/auth/admin/users', { headers: { Authorization: token } })

// PATCH /auth/admin/approve/:userId
export const approveUser = (userId, token) =>
  api.patch(`/auth/admin/approve/${userId}`, {}, { headers: { Authorization: token } })

// DELETE /auth/admin/reject/:userId
export const rejectUser = (userId, token) =>
  api.delete(`/auth/admin/reject/${userId}`, { headers: { Authorization: token } })
