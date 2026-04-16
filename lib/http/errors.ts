import { AxiosError } from 'axios';

type DjangoErrorPayload =
  | string
  | { detail?: unknown; error?: unknown; message?: unknown;[k: string]: unknown }

export function normalizeError(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as DjangoErrorPayload | undefined
    if (data) {
      if (typeof data === 'string') return data
      if (typeof data.detail === 'string') return data.detail
      if (typeof data.error === 'string') return data.error
      if (typeof data.message === 'string') return data.message
      const firstKey = Object.keys(data).find((k) => !['detail', 'error', 'message'].includes(k))
      if (firstKey) {
        const val = (data as Record<string, unknown>)[firstKey]
        if (Array.isArray(val) && val.length > 0) return String(val[0])
        if (typeof val === 'string') return val
      }
    }
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return 'Unexpected error'
}