import { Link } from 'react-router-dom'

const highlights = [
  'Fast client registration with secure JWT login',
  'Shipment creation uses saved sender profile details',
  'Public tracking for customers and admin controls for operations',
]

const featureCards = [
  {
    title: 'Client onboarding',
    body: 'Capture name, email, password, and address so shipments are generated from trusted sender data.',
  },
  {
    title: 'Courier operations',
    body: 'Staff can view all shipments, update statuses, and keep the logistics flow visible.',
  },
  {
    title: 'Tracking first',
    body: 'Customers can track by shipment number without needing to log in.',
  },
]

export function HomePage() {
  return (
    <div className="space-y-10 pb-8 pt-4">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-100">
            Courier Service App for Half Life assignment
          </div>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              A polished courier portal for clients, operations, and live shipment tracking.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Built with React, Vite, Tailwind, Redux Toolkit, Express, Prisma, and PostgreSQL.
              The app separates client workflows from admin operations while keeping the UI clear
              and professional.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-sky-500/20 transition hover:opacity-95"
            >
              Create account
            </Link>
            <Link
              to="/login"
              className="rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              to="/track"
              className="rounded-full border border-white/10 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
            >
              Track shipment
            </Link>
          </div>

          <ul className="grid gap-3 sm:grid-cols-3">
            {highlights.map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-slate-200 shadow-lg shadow-slate-950/20 backdrop-blur"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <div className="space-y-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-200/70">
              Operational snapshot
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Metric label="Secure auth" value="JWT + roles" />
              <Metric label="Tracking" value="Public lookup" />
              <Metric label="Database" value="PostgreSQL" />
              <Metric label="API" value="Express + Prisma" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 text-sm text-slate-300">
            {featureCards.map((card) => (
              <div key={card.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{card.title}</p>
                <p className="mt-1 leading-6 text-slate-300">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  )
}
