import api from './axiosInstance'

export const getRequests = () => api.get('/requests')
export const createRequest = (data) => api.post('/requests', data)
export const updateRequest = (id, data) => api.patch(`/requests/${id}`, data)
export const markAcceptedSeen = (id) => api.patch(`/requests/${id}/mark-seen`, {})
