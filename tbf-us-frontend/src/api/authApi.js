import api from './axiosInstance'

// POST /auth/register
// Body: { username, name, studentId, email, phone, university, faculty, department, profilePicture (data URL), password }
// Response: "User registered successfully" (plain text)
export const registerUser = (data) => api.post('/auth/register', data)

// POST /auth/login
// Body: { identity, password }
// Response: { token, user }
export const loginUser = (data) => api.post('/auth/login', data)
