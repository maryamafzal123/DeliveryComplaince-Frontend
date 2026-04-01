
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Forgot Password</h2>
        <p className="text-gray-500 text-sm mt-1">
          We will send you a reset link
        </p>
      </div>
      <ForgotPasswordForm />
    </div>
  )
}