import type { FormEvent } from 'react'
import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearTrackedShipment, trackShipment } from '../features/shipments/shipmentsSlice'
import { StatusBadge } from '../components/ui/StatusBadge'

export function TrackShipmentPage() {
  const dispatch = useAppDispatch()
  const { trackedShipment, trackingStatus, error } = useAppSelector((state) => state.shipments)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingError, setTrackingError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTrackingError('')
    
    if (!trackingNumber.trim()) {
      setTrackingError('Tracking number is required')
      return
    }
    
    if (trackingNumber.trim().length < 3) {
      setTrackingError('Tracking number must be valid')
      return
    }
    
    dispatch(clearTrackedShipment())
    await dispatch(trackShipment(trackingNumber.trim()))
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-200/70">Track shipment</p>
        <h1 className="text-4xl font-black text-white">Check a shipment in seconds</h1>
        <p className="max-w-2xl text-slate-300">
          Enter a tracking number to see the latest shipment status.
        </p>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1 space-y-2">
            <input
              value={trackingNumber}
              onChange={(event) => {
                setTrackingNumber(event.target.value)
                if (trackingError) setTrackingError('')
              }}
              placeholder="Enter tracking number"
              className={trackingError ? "w-full rounded-xl border border-rose-400/40 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/20" : "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"}
            />
            {trackingError && <span className="text-xs text-rose-400">{trackingError}</span>}
          </div>
          <button
            type="submit"
            disabled={trackingStatus === 'loading' || !!trackingError}
            className="rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {trackingStatus === 'loading' ? 'Tracking...' : 'Track shipment'}
          </button>
        </form>

        {error ? (
          <div className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        {trackedShipment ? (
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Tracking number</p>
                <p className="mt-1 text-lg font-semibold text-white">{trackedShipment.trackingNumber}</p>
              </div>
              <StatusBadge status={trackedShipment.status} />
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Info label="Sender" value={`${trackedShipment.senderName} · ${trackedShipment.senderAddress}`} />
              <Info label="Recipient" value={`${trackedShipment.recipientName} · ${trackedShipment.recipientAddress}`} />
            </div>
            <Info label="Shipment details" value={trackedShipment.details || 'No additional details provided.'} className="mt-4" />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Info({
  label,
  value,
  className = '',
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-200">{value}</p>
    </div>
  )
}
