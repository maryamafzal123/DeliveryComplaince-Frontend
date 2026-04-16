'use client'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import {
  removeNotification,
  selectNotifications,
} from '@/lib/store/slices/uiSlice'
import { useEffect } from 'react'
import { toast } from 'sonner'

export function SonnerBridge() {
  const dispatch = useAppDispatch()
  const notifications = useAppSelector(selectNotifications)

  useEffect(() => {
    if (notifications.length === 0) return
    notifications.forEach((n) => {
      switch (n.type) {
        case 'success':
          toast.success(n.message)
          break
        case 'error':
          toast.error(n.message)
          break
        case 'info':
        default:
          toast(n.message)
      }
      dispatch(removeNotification(n.id))
    })
  }, [notifications, dispatch])

  return null
}