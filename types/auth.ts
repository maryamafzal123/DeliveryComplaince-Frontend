export interface User {
  id: string
  name: string
  email: string
  traccar_id: string
  created_at: string
}

export interface Tokens {
  access: string
  refresh: string
}

export interface LoginResponse {
  success: boolean
  user: User
  tokens: Tokens
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface ForgotPasswordData {
  email: string
}

export interface ResetPasswordData {
  uid: string
  token: string
  password: string
  password_confirmation: string
}