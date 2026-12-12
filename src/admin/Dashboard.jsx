import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Image, Loader2, Ticket, Users } from 'lucide-react'
import { adminApi } from '../lib/api'
import { inr } from '../lib/utils'

const cards = [
  { key: 'registrations', label: 'Total registrations', icon: Users },
  { key: 'paid', label: 'Confirmed payments', icon: Ticket },
  { key: 'revenue', label: 'Collected', icon: Ticket, money: true },
  { key: 'speakers', label: 'Live speakers', icon: Users },
]

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.overview().then(setData).catch((err) => setError(err.message))
  }, [])

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Overview</p>
          <h1 className="display mt-2 text-3xl">Dashboard</h1>
          <p className="body-copy mt-2 !text-[.85rem]">A live snapshot of the event website and registrations.</p>
        </div>
        <Link to="/admin/homepage" className="btn btn-primary !min-h-[42px]">Edit homepage <ArrowUpRight size={14} /></Link>
      </div>

      {error && <p className="mt-8 border-l-2 border-[#EB0028] pl-3 text-sm text-[#F5E6D8]" role="alert">{error}</p>}
      {!data && !error && <div className="mt-12 flex items-center gap-3 text-sm text-[#A18C84]" role="status" aria-live="polite"><Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading overview…</div>}

      {data && (
        <>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ key, label, icon: Icon, money }) => (
              <div key={key} className="panel p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[.68rem] uppercase tracking-[.16em] text-[#A18C84]">{label}</p>
                  <Icon size={17} className="text-[#EB0028]" />
                </div>
                <p className="mt-6 font-display text-3xl text-[#F5E6D8]">{money ? inr(data.counts[key]) : data.counts[key]}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
            <section className="panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#3D0E0E] px-6 py-5">
                <h2 className="font-display text-lg">Recent registrations</h2>
                <Link to="/admin/registrations" className="text-link !text-[.62rem]">View all <ArrowUpRight size={12} /></Link>
              </div>
              {data.recentRegistrations.length ? (
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <caption className="sr-only">Recent registrations with ticket, payment status and registration date.</caption>
                    <thead><tr><th scope="col">Name</th><th scope="col">Pass</th><th scope="col">Status</th><th scope="col">When</th></tr></thead>
                    <tbody>
                      {data.recentRegistrations.map((row) => (
                        <tr key={row.id}>
                          <td className="text-[#F5E6D8]">{row.fullName}</td>
                          <td>{row.ticketName}</td>
                          <td><span className={row.paymentStatus === 'paid' ? 'badge badge-paid' : 'badge badge-hidden'}>{row.paymentStatus}</span></td>
                          <td className="text-[#A18C84]">{new Date(row.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="px-6 py-10 text-center text-sm text-[#A18C84]">No registrations yet.</p>}
            </section>

            <section className="panel p-6">
              <h2 className="font-display text-lg">Quick links</h2>
              <div className="mt-5 grid gap-3">
                {[
                  ['Add a speaker', '/admin/speakers', Users],
                  ['Manage tickets', '/admin/tickets', Ticket],
                  ['Upload gallery images', '/admin/gallery', Image],
                  ['Edit event details', '/admin/events', CalendarDays],
                ].map(([label, to, Icon]) => (
                  <Link key={label} to={to} className="flex items-center gap-3 border border-[#3D0E0E] p-3 text-sm text-[#A18C84] transition hover:border-[#862424] hover:text-[#F5E6D8]">
                    <Icon size={15} className="text-[#EB0028]" /> {label} <ArrowUpRight size={13} className="ml-auto" />
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
