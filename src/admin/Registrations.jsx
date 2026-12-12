import { useEffect, useId, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Download, Eye, Loader2, Search } from 'lucide-react'
import { adminApi } from '../lib/api'
import { cx, inr } from '../lib/utils'
import Modal from '../components/Modal'

export default function Registrations() {
  const { notify } = useOutletContext()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [ticket, setTicket] = useState('')
  const [selected, setSelected] = useState(null)
  const searchId = useId()
  const statusFilterId = useId()
  const ticketFilterId = useId()

  useEffect(() => {
    adminApi.list('registrations').then(setRows).catch((err) => notify(err.message, 'error')).finally(() => setLoading(false))
  }, [])

  const tickets = useMemo(() => [...new Set(rows.map((row) => row.ticketName).filter(Boolean))], [rows])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (status && row.paymentStatus !== status) return false
      if (ticket && row.ticketName !== ticket) return false
      if (!term) return true
      return [row.fullName, row.email, row.phone, row.reference, row.ticketName].some((value) => String(value || '').toLowerCase().includes(term))
    })
  }, [rows, query, status, ticket])

  const changeStatus = async (row, next) => {
    try {
      await adminApi.update('registrations', row.id, { paymentStatus: next })
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, paymentStatus: next } : item))
      notify('Registration status updated.')
    } catch (err) { notify(err.message, 'error') }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Attendee management</p>
          <h1 className="display mt-2 text-3xl">Registrations</h1>
          <p className="body-copy mt-2 !text-[.85rem]">{rows.length} total registration{rows.length === 1 ? '' : 's'}. Attendee details are private to this console.</p>
        </div>
        <a href={adminApi.exportRegistrations()} className="btn btn-ghost !min-h-[42px]" onClick={(e) => e.currentTarget.setAttribute('download', 'tedxdbsgu-registrations.csv')}>
          <Download size={15} /> Export CSV
        </a>
      </div>

      <div className="panel mt-8 overflow-hidden">
        <div className="flex flex-wrap gap-3 border-b border-[#3D0E0E] p-4">
          <div className="relative min-w-[200px] flex-1">
            <label className="sr-only" htmlFor={searchId}>Search registrations</label>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18C84]" aria-hidden="true" />
            <input id={searchId} className="field !pl-9" placeholder="Search name, email, phone or reference…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <label className="sr-only" htmlFor={statusFilterId}>Filter by payment status</label>
          <select id={statusFilterId} className="field !w-auto min-w-[150px]" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {['awaiting_payment', 'paid', 'refunded', 'cancelled'].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <label className="sr-only" htmlFor={ticketFilterId}>Filter by ticket</label>
          <select id={ticketFilterId} className="field !w-auto min-w-[150px]" value={ticket} onChange={(e) => setTicket(e.target.value)}>
            <option value="">All tickets</option>
            {tickets.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 p-10 text-sm text-[#A18C84]" role="status" aria-live="polite"><Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading registrations…</div>
        ) : filtered.length ? (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <caption className="sr-only">Registrations. Use the payment status control to update a registration and the view button to inspect its details.</caption>
              <thead><tr><th scope="col">Reference</th><th scope="col">Attendee</th><th scope="col">Ticket</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col"><span className="sr-only">Details</span></th></tr></thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td className="font-mono !text-[.72rem] text-[#A18C84]">{row.reference}</td>
                    <td><span className="text-[#F5E6D8]">{row.fullName}</span><br /><span className="text-[.7rem] text-[#A18C84]">{row.email}</span></td>
                    <td>{row.ticketName}</td>
                    <td className="text-[#F5E6D8]">{inr(row.pricePaid)}</td>
                    <td>
                      <select
                        className={cx('border border-[#3D0E0E] bg-[#0E0100] px-2 py-1 text-[.7rem]', row.paymentStatus === 'paid' ? 'text-[#F5E6D8]' : 'text-[#A18C84]')}
                        value={row.paymentStatus}
                        onChange={(e) => changeStatus(row, e.target.value)}
                        aria-label={`Payment status for ${row.fullName || row.reference || row.id}`}
                      >
                        {['pending', 'awaiting_payment', 'paid', 'refunded', 'cancelled'].map((value) => <option key={value} value={value}>{value}</option>)}
                      </select>
                    </td>
                    <td className="text-[#A18C84]">{new Date(row.createdAt).toLocaleDateString('en-IN')}</td>
                    <td><button type="button" onClick={() => setSelected(row)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#3D0E0E] p-2 text-[#A18C84] hover:text-[#F5E6D8]" aria-label={`View registration ${row.reference || row.fullName || row.id}`}><Eye size={14} aria-hidden="true" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="p-10 text-center text-sm text-[#A18C84]">No registrations match these filters.</p>}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Registration details">
        {selected && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Reference', selected.reference], ['Name', selected.fullName], ['Email', selected.email], ['Phone', selected.phone],
              ['Organization', selected.organization], ['Ticket', selected.ticketName], ['Amount', inr(selected.pricePaid)],
              ['Payment status', selected.paymentStatus], ['Payment ID', selected.paymentId || '—'], ['Registered', new Date(selected.createdAt).toLocaleString('en-IN')],
            ].map(([label, value]) => (
              <div key={label} className="border border-[#3D0E0E] bg-[#0E0100]/50 p-4">
                <p className="field-label !mb-1">{label}</p>
                <p className="break-words text-[.84rem] text-[#F5E6D8]">{value || '—'}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
