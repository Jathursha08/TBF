import api from './axiosInstance'

// GET /trips — requires auth; returns trips from your university only
export const getTrips = () => api.get('/trips')

// GET /trips/:id — requires auth; same university as trip
export const getTrip = (id) => api.get(`/trips/${id}`)

// POST /trips — requires auth
// Body: { from, to, travelDate, vehicleType, seatsAvailable, costPerPerson }
export const createTrip = (data) => api.post('/trips', data)

// PATCH /trips/:id — requires auth
export const updateTrip = (id, data) => api.patch(`/trips/${id}`, data)

// DELETE /trips/:id — requires auth
export const deleteTrip = (id) => api.delete(`/trips/${id}`)
