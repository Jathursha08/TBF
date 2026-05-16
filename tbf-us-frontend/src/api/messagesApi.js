import api from './axiosInstance'

export const getMessages = (requestId) => api.get(`/messages/${requestId}`)
export const sendMessage = (requestId, text) => api.post(`/messages/${requestId}`, { text })
export const getUnreadCount = () => api.get('/messages/unread-count')
export const getUnreadSenders = () => api.get('/messages/unread-senders')

