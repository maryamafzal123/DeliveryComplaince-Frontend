'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { authAPI } from '@/lib/api'
import { saveTokens, getRole } from '@/lib/auth'

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    // Basic validation
    if (!email || !password) {
      setError('Please enter email and password')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await authAPI.login({ email, password })

      // Save tokens to localStorage
      saveTokens(response.tokens.access, response.tokens.refresh)

      // Get role from JWT token
      const role = getRole(response.tokens.access)

      // Redirect based on role
      if (role === 'fleet') {
        router.push('/fleet/dashboard')
      } else if (role === 'pepsi') {
        router.push('/pepsi/dashboard')
      } else if (role === 'admin') {
        router.push('/admin')
      } else {
        setError('Unknown role. Contact administrator.')
      }

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <Input
        label="Email"
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />

      <Input
        label="Password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />

      {/* Forgot password link */}
      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
        >
          Forgot Password?
        </Link>
      </div>

      <Button
        type="submit"
        onClick={handleLogin}
        loading={loading}
        fullWidth
      >
        Login
      </Button>
    </div>
  )
}