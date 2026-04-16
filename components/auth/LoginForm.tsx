'use client'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/label'
import { SpinnerButton } from '@/components/uiUtils/SpinnerButton'
import { login } from '@/endpoints/auth'
import { getDashboardRoute } from '@/lib/auth-redirect'
import { useAppDispatch } from '@/lib/store/hooks'
import { setCredentials } from '@/lib/store/slices/authSlice'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface LoginFormValues {
  email: string
  password: string
}

export default function LoginForm() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const credentials = await login(values)
      if (!credentials.user.role) {
        toast.error('Unknown role. Contact administrator.')
        setError('root', { message: 'Unknown role. Contact administrator.' })
        return
      }
      dispatch(setCredentials(credentials))
      toast.success('Login Successful')
      router.replace(getDashboardRoute(credentials.user.role))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.'
      toast.error(message)
      setError('root', { message })
    }
  })

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {errors.root?.message && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {errors.root.message}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          disabled={isSubmitting}
          aria-invalid={!!errors.email}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address',
            },
          })}
        />
        {errors.email && (
          <p className="text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={isSubmitting}
          aria-invalid={!!errors.password}
          {...register('password', {
            required: 'Password is required',
            minLength: {
              value: 4,
              message: 'Password must be at least 4 characters',
            },
          })}
        />
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      <SpinnerButton
        type="submit"
        isLoading={isSubmitting}
        label="Login"
        loadingLabel="Signing in..."
      />
    </form>
  )
}