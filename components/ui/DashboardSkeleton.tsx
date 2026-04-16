import { Spinner } from '@/components/ui/spinner'

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex min-h-[60vh] w-full items-center justify-center"
    >
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  )
}