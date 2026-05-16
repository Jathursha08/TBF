// Lightweight JWT payload decoder — no signature verification needed client-side
export const jwtDecode = (token) => {
  try {
    const payload = token.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded)
  } catch {
    throw new Error('Invalid JWT')
  }
}

// Returns true if token is expired
export const isTokenExpired = (token) => {
  try {
    const { exp } = jwtDecode(token)
    return Date.now() >= exp * 1000
  } catch {
    return true
  }
}
