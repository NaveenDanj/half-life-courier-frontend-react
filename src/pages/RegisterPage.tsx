import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearAuthError, hydrateSession, register } from '../features/auth/authSlice'

interface ValidationErrors {
  name?: string
  email?: string
  password?: string
  address?: string
}

export function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { session, status, error } = useAppSelector((state) => state.auth)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [address, setAddress] = useState('')
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

  useEffect(() => {
    void dispatch(hydrateSession())
  }, [dispatch])

  useEffect(() => {
    if (session) {
      navigate('/dashboard')
    }
  }, [navigate, session])

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {}

    if (!name.trim()) {
      errors.name = 'Name is required'
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters'
    }

    if (!email.trim()) {
      errors.email = 'Email is required'
    } else if (!email.includes('@') || !email.includes('.')) {
      errors.email = 'Invalid email format'
    }

    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    if (!address.trim()) {
      errors.address = 'Address is required'
    } else if (address.trim().length < 5) {
      errors.address = 'Address must be at least 5 characters'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dispatch(clearAuthError())
    
    if (!validateForm()) {
      return
    }
    
    const result = await dispatch(register({ name, email, password, address }))
    if (register.fulfilled.match(result)) {
      navigate('/dashboard')
    }
  }

  const handleFieldChange = (fieldName: keyof ValidationErrors, value: string) => {
    if (fieldName === 'name') setName(value)
    if (fieldName === 'email') setEmail(value)
    if (fieldName === 'password') setPassword(value)
    if (fieldName === 'address') setAddress(value)
    
    // Clear error for this field when user starts typing
    if (validationErrors[fieldName]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldName]
        return newErrors
      })
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      <div className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-200/70">Client onboarding</p>
        <h1 className="text-4xl font-black text-white">Create your courier account</h1>
        <p className="max-w-xl text-slate-300">
          We store your profile address so shipment creation can automatically capture sender details.
        </p>
      </div>
      <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        {error ? (
          <div className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field 
            label="Full name" 
            value={name} 
            onChange={(val) => handleFieldChange('name', val)} 
            type="text" 
            placeholder="Adele Johnson"
            error={validationErrors.name}
          />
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
            placeholder="Minimum 6 characters"
            error={validationErrors.password}
          />
          <Field 
            label="Address" 
            value={address} 
            onChange={(val) => handleFieldChange('address', val)} 
            type="text" 
            placeholder="12 Main Street, London"
            error={validationErrors.address}
          />
          <button
            type="submit"
            disabled={status === 'loading' || Object.keys(validationErrors).length > 0}
            className="w-full rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-4 py-3 font-semibold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'loading' ? 'Creating account...' : 'Create account'}
          </button>
        </form>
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
