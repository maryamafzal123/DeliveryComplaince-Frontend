'use client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { authAPI } from '@/lib/api'
import { getRole, saveTokens } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from "sonner"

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
        toast.success("Login Successful")
        router.push('/fleet/dashboard')
      } else if (role === 'pepsi') {
        toast.success("Login Successful")
        router.push('/pepsi/dashboard')
      } else if (role === 'admin') {
        toast.success("Login Successful")
        router.push('/admin')
      } else {
        toast.error("Unknown role. Contact administrator.")
        setError('Unknown role. Contact administrator.')
      }

    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message)
        setError(err.message)
      } else {
        toast.error("Login failed. Please try again.")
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
      <Label>Email</Label>
      <Input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />

      <Label>Password</Label>
      <Input
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />

      <Button
        type="submit"
        onClick={handleLogin}
      >
        Login
      </Button>
    </div>
  )
}