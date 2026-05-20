import type { ReactNode, FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearAuthError, hydrateSession, login } from '../features/auth/authSlice'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { session, status, error } = useAppSelector((state) => state.auth)
  interface ValidationErrors {
    email?: string
    password?: string
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

  useEffect(() => {
    void dispatch(hydrateSession())
  }, [dispatch])

  useEffect(() => {
    if (session) {
      navigate('/dashboard')
    }
  }, [navigate, session])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dispatch(clearAuthError())
    
    if (!validateForm()) {
      return
    }
    
    const result = await dispatch(login({ email, password }))
    if (login.fulfilled.match(result)) {
      navigate('/dashboard')
    }
  }

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {}

    if (!email.trim()) {
      errors.email = 'Email is required'
    } else if (!email.includes('@') || !email.includes('.')) {
      errors.email = 'Invalid email format'
    }

    if (!password) {
      errors.password = 'Password is required'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFieldChange = (fieldName: 'email' | 'password', value: string) => {
    if (fieldName === 'email') setEmail(value)
    if (fieldName === 'password') setPassword(value)
    
    // Clear error for this field when user starts typing
    if (validationErrors[fieldName]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldName]
        return newErrors
      })
    }
  }
  return <AuthCard title="Welcome back" subtitle="Sign in to manage shipments and track deliveries." error={error}>
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field 
        label="Email address" 
        value={email} 
        onChange={(val) => handleFieldChange('email', val)} 
        type="email" 
        placeholder="client@company.com"
        error={validationErrors.email}
      />
      <Field 
        label="Password" 
        value={password} 
        onChange={(val) => handleFieldChange('password', val)} 
        type="password" 
        placeholder="Your password"
        error={validationErrors.password}
      />
      <button
        type="submit"
        disabled={status === 'loading' || Object.keys(validationErrors).length > 0}
        className="w-full rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-4 py-3 font-semibold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  </AuthCard>
}

function AuthCard({
  title,
  subtitle,
  error,
  children,
}: {
  title: string
  subtitle: string
  error: string | null
  children: ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      <div className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-200/70">Authentication</p>
        <h1 className="text-4xl font-black text-white">{title}</h1>
        <p className="max-w-xl text-slate-300">{subtitle}</p>
      </div>
      <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        {error ? (
          <div className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}
        {children}
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type,
  placeholder,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type: 'email' | 'password' | 'text'
  placeholder: string
  error?: string
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        {error && <span className="text-xs text-rose-400">{error}</span>}
      </div>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        placeholder={placeholder}
        className={error ? "w-full rounded-xl border border-rose-400/40 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/20" : "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"}
      />
    </label>
  )
}
