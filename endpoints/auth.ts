import { getRoleFromAccessToken } from '@/lib/auth'
import { apiClient, publicClient } from '@/lib/http/client'
import { normalizeError } from '@/lib/http/errors'
import type {
  AuthUser,
  SetCredentialsPayload,
} from '@/lib/store/slices/authSlice'
import type { LoginCredentials } from '@/types/auth'
import { AUTH_URLS } from './urls/auth'

interface BackendLoginResponse {
  success?: boolean
  user: { id: number; email: string; name?: string;[k: string]: unknown }
  tokens: { access: string; refresh: string }
}

export async function login(
  credentials: LoginCredentials,
): Promise<SetCredentialsPayload> {
  try {
    const { data } = await publicClient.post<BackendLoginResponse>(
      AUTH_URLS.login,
      credentials,
    )
    const accessToken = data.tokens.access
    const refreshToken = data.tokens.refresh
    const user: AuthUser = {
      id: data.user.id ?? null,
      email: data.user.email ?? null,
      role: getRoleFromAccessToken(accessToken),
      permissions: [],
    }
    return { accessToken, refreshToken, user }
  } catch (err) {
    throw new Error(normalizeError(err))
  }
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    await apiClient.post(AUTH_URLS.logout, { refresh: refreshToken })
  } catch {
    // Swallow: logout should always proceed client-side.
  }
}