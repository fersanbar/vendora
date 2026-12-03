import { Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { PuertaSuscripcion } from '@/features/billing/PuertaSuscripcion'
import { SuscripcionProvider } from '@/features/billing/SuscripcionProvider'
import { SyncProvider } from '@/features/sync/SyncProvider'
import { useAuth } from './useAuth'

export function ProtectedRoute() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-neutral-400" />
      </div>
    )
  }
  if (!session) return <Navigate to="/login" replace />

  return (
    <SyncProvider>
      <SuscripcionProvider key={session.user.id}>
        <PuertaSuscripcion />
      </SuscripcionProvider>
    </SyncProvider>
  )
}