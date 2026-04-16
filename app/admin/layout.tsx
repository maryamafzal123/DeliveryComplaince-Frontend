'use client'
import Sidebar from '@/components/admin/Sidebar'
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton'
import { useRequireRole } from '@/hooks/useRequireRole'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isChecking } = useRequireRole('admin')

  if (isChecking) {
    return <DashboardSkeleton />
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  )
}