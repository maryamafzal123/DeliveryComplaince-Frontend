'use client'
import { SonnerBridge } from '@/components/notifications/SonnerBridge'
import { Spinner } from '@/components/ui/spinner'
import { setupClient } from '@/lib/http/client'
import { setupRefreshInterceptor } from '@/lib/http/interceptors'
import { persistor, store } from '@/lib/store'
import { clearAuth, selectAccessToken } from '@/lib/store/slices/authSlice'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'

function FullPageSpinner() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-screen w-full items-center justify-center"
    >
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  )
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [rehydrated, setRehydrated] = useState(
    () => persistor.getState().bootstrapped,
  )

  useEffect(() => {
    setupClient(
      () => selectAccessToken(store.getState()),
      () => {
        store.dispatch(clearAuth())
        router.replace('/login')
      },
    )
    setupRefreshInterceptor(store)
  }, [router])

  useEffect(() => {
    if (rehydrated) return
    const unsubscribe = persistor.subscribe(() => {
      if (persistor.getState().bootstrapped) {
        setRehydrated(true)
      }
    })
    return unsubscribe
  }, [rehydrated])

  if (!rehydrated) return <FullPageSpinner />

  return (
    <Provider store={store}>
      <SonnerBridge />
      {children}
    </Provider>
  )
}