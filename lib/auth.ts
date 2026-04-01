// Manages JWT tokens in browser

export const saveTokens = (access: string, refresh: string) => {
  localStorage.setItem('access_token', access)
  localStorage.setItem('refresh_token', refresh)
}

export const getAccessToken = (): string | null => {
  return localStorage.getItem('access_token')
}

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refresh_token')
}

export const removeTokens = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

export const isLoggedIn = (): boolean => {
  return !!localStorage.getItem('access_token')
}

export const getRole = (token: string): string => {
  try {
    // JWT token has 3 parts separated by dots
    // Middle part (index 1) has the data
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.role
  } catch {
    return ''
  }
}