import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import {
  createShipment,
  fetchShipments,
  updateShipmentStatus,
} from '../features/shipments/shipmentsSlice'
import { StatusBadge } from '../components/ui/StatusBadge'

const shipmentStatusOptions = ['PENDING', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'] as const

interface ValidationErrors {
  recipientName?: string
  recipientAddress?: string
}

export function DashboardPage() {
  const dispatch = useAppDispatch()
  const session = useAppSelector((state) => state.auth.session)
  const { items, listStatus, actionStatus, error } = useAppSelector((state) => state.shipments)
  const [recipientName, setRecipientName] = useState('')
  const [recipientAddress, setRecipientAddress] = useState('')
  const [details, setDetails] = useState('')
  const [statusDrafts, setStatusDrafts] = useState<Record<string, string>>({})
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

  useEffect(() => {
    void dispatch(fetchShipments())
  }, [dispatch])

  const stats = useMemo(() => {
    const total = items.length
    const pending = items.filter((shipment) => shipment.status === 'PENDING').length
    const transit = items.filter((shipment) => shipment.status === 'IN_TRANSIT').length
    const delivered = items.filter((shipment) => shipment.status === 'DELIVERED').length
    return { total, pending, transit, delivered }
  }, [items])

  const validateShipmentForm = (): boolean => {
    const errors: ValidationErrors = {}

    if (!recipientName.trim()) {
      errors.recipientName = 'Recipient name is required'
    } else if (recipientName.trim().length < 2) {
      errors.recipientName = 'Recipient name must be at least 2 characters'
    }

    if (!recipientAddress.trim()) {
      errors.recipientAddress = 'Recipient address is required'
    } else if (recipientAddress.trim().length < 5) {
      errors.recipientAddress = 'Recipient address must be at least 5 characters'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFieldChange = (fieldName: keyof ValidationErrors, value: string) => {
    if (fieldName === 'recipientName') setRecipientName(value)
    if (fieldName === 'recipientAddress') setRecipientAddress(value)
    
    // Clear error for this field when user starts typing
    if (validationErrors[fieldName]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldName]
        return newErrors
      })
    }
  }

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session?.user?.name || !session.user.address) return

    if (!validateShipmentForm()) {
      return
    }

    const result = await dispatch(
      createShipment({
        senderName: session.user.name,
        senderAddress: session.user.address,
        recipientName,
        recipientAddress,
        details,
      }),
    )

    if (createShipment.fulfilled.match(result)) {
      setRecipientName('')
      setRecipientAddress('')
      setDetails('')
      setValidationErrors({})
    }
  }

  return (
    <div className="space-y-8 pb-10">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-200/70">Dashboard</p>
          <h1 className="text-4xl font-black text-white">
            {session?.user?.isAdmin ? 'Operations dashboard' : 'My shipments'}
          </h1>
          <p className="max-w-2xl text-slate-300">
            {session?.user?.isAdmin
              ? 'Admin users can review every shipment and update delivery status.'
              : 'Create shipments from your saved profile, then monitor the shipping queue.'}
          </p>

          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="Total" value={stats.total} />
            <Stat label="Pending" value={stats.pending} />
            <Stat label="In transit" value={stats.transit} />
            <Stat label="Delivered" value={stats.delivered} />
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
            Sender profile
          </p>
          <div className="mt-4 space-y-3 text-sm text-slate-200">
            <InfoRow label="Name" value={session?.user?.name ?? 'Not set'} />
            <InfoRow label="Email" value={session?.user?.email ?? 'Not set'} />
            <InfoRow label="Address" value={session?.user?.address ?? 'Not set'} />
            <InfoRow label="Role" value={session?.user?.isAdmin ? 'Admin' : 'Client'} />
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <div className="mb-5 space-y-2">
            <h2 className="text-2xl font-bold text-white">Create shipment</h2>
            <p className="text-sm text-slate-400">Sender details are pulled from your profile automatically.</p>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <Field 
              label="Recipient name" 
              value={recipientName} 
              onChange={(val) => handleFieldChange('recipientName', val)} 
              placeholder="Recipient full name"
              error={validationErrors.recipientName}
            />
            <Field 
              label="Recipient address" 
              value={recipientAddress} 
              onChange={(val) => handleFieldChange('recipientAddress', val)} 
              placeholder="Delivery address"
              error={validationErrors.recipientAddress}
            />
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-200">Shipment details</span>
              <textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Package type, weight, special handling, etc."
                rows={5}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
            <button
              type="submit"
              disabled={actionStatus === 'loading' || Object.keys(validationErrors).length > 0}
              className="w-full rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-4 py-3 font-semibold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionStatus === 'loading' ? 'Saving shipment...' : 'Create shipment'}
            </button>
          </form>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <div className="mb-5 space-y-2">
            <h2 className="text-2xl font-bold text-white">Shipments</h2>
            <p className="text-sm text-slate-400">
              {session?.user?.isAdmin ? 'All shipments across the platform.' : 'Your shipment history.'}
            </p>
          </div>

          {listStatus === 'loading' ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-slate-300">
              Loading shipments...
            </div>
          ) : null}

          {error ? (
            <div className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <div className="space-y-4">
            {items.map((shipment) => (
              <article key={shipment.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Tracking number</p>
                    <p className="mt-1 font-semibold text-white">{shipment.trackingNumber}</p>
                  </div>
                  <StatusBadge status={shipment.status} />
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <InfoBlock label="Sender" value={shipment.senderName} />
                  <InfoBlock label="Recipient" value={shipment.recipientName} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">{shipment.details || 'No additional details.'}</p>

                {session?.user?.isAdmin ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <select
                      value={statusDrafts[shipment.id] ?? shipment.status}
                      onChange={(event) =>
                        setStatusDrafts((current) => ({ ...current, [shipment.id]: event.target.value }))
                      }
                      className="flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none"
                    >
                      {shipmentStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = (statusDrafts[shipment.id] ?? shipment.status) as typeof shipmentStatusOptions[number]
                        void dispatch(updateShipmentStatus({ id: shipment.id, status: nextStatus }))
                      }}
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Update status
                    </button>
                  </div>
                ) : null}
              </article>
            ))}

            {items.length === 0 && listStatus !== 'loading' ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-4 py-8 text-center text-sm text-slate-300">
                No shipments yet. Create your first shipment to get started.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 shadow-lg shadow-slate-950/20 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <p className="text-slate-400">{label}</p>
      <p className="max-w-[60%] text-right text-slate-100">{value}</p>
    </div>
  )
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-1 text-sm text-slate-100">{value}</p>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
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
        placeholder={placeholder}
        className={error ? "w-full rounded-xl border border-rose-400/40 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/20" : "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"}
      />
    </label>
  )
}
