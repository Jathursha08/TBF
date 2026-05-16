import api from './axiosInstance'

export const getUsers = () => api.get('/users')
export const getUser = (id) => api.get(`/users/${id}`)
export const updateUser = (id, data) => api.patch(`/users/${id}`, data)
export const deleteUser = (id) => api.delete(`/users/${id}`)
export const addRating = (id, data) => api.post(`/users/${id}/ratings`, data)
