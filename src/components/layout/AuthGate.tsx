import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'

export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useAppSelector((state) => state.auth.session)
  const status = useAppSelector((state) => state.auth.status)

  if (status === 'loading') {
    return <AuthLoading />
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return children
}

export function PublicOnly({ children }: { children: ReactNode }) {
  const session = useAppSelector((state) => state.auth.session)

  if (session) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const session = useAppSelector((state) => state.auth.session)

  if (!session?.user.isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function AuthLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="rounded-3xl border border-white/10 bg-white/5 px-6 py-5 text-sm text-slate-300 shadow-2xl shadow-slate-950/30 backdrop-blur">
        Restoring your session...
      </div>
    </div>
  )
}
