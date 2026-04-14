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
    const payload = JSON.parse(atob(token.split('.')[1]))
    const roles: string[] = payload.roles || []  // ← "roles" plural, array
    // Priority order: admin first
    if (roles.includes('admin')) return 'admin'
    if (roles.includes('fleet')) return 'fleet'
    if (roles.includes('pepsi')) return 'pepsi'
    return ''
  } catch {
    return ''
  }
}