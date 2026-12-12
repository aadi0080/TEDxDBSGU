import { useEffect, useState } from 'react'
import { ArrowRight, Check, Loader2, ShieldCheck, Ticket as TicketIcon } from 'lucide-react'
import Modal from './Modal'
import Reveal from './Reveal'
import TiltCard from '../visual/TiltCard'
import { publicApi } from '../lib/api'
import { inr } from '../lib/utils'

const emptyForm = { fullName: '', email: '', phone: '', organization: '', ticketId: '' }

let razorpayPromise

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  if (razorpayPromise) return razorpayPromise
  razorpayPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(window.Razorpay)
    script.onerror = () => {
      razorpayPromise = undefined
      reject(new Error('Unable to load the payment gateway.'))
    }
    document.body.appendChild(script)
  })
  return razorpayPromise
}

export default function Tickets({ tickets = [], registrationLink = '#tickets' }) {
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [payment, setPayment] = useState({ enabled: false, keyId: null })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  useEffect(() => {
    publicApi.paymentConfig().then(setPayment).catch(() => {})
  }, [])

  useEffect(() => {
    if (selected) setForm((f) => ({ ...f, ticketId: selected.id }))
  }, [selected])

  const close = () => {
    setSelected(null)
    setConfirmation(null)
    setError('')
    setStatus('idle')
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('loading')
    try {
      const registration = await publicApi.register({ ...form, ticketId: selected.id })
      setConfirmation(registration)

      if (!payment.enabled) {
        setStatus('saved')
        return
      }

      setStatus('payment')
      const Razorpay = await loadRazorpay()
      const registrationId = registration.id
      if (!registrationId) {
        setStatus('saved')
        return
      }
      const order = await publicApi.createPaymentOrder(registrationId)

      const checkout = new Razorpay({
        key: order.keyId || payment.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'TEDxDBSGU',
        description: registration.ticketName,
        order_id: order.orderId,
        prefill: { name: registration.fullName, email: registration.email, contact: form.phone },
        theme: { color: '#EB0028' },
        handler: async (response) => {
          setStatus('verifying')
          try {
            const result = await publicApi.verifyPayment({ ...response, registrationId })
            setConfirmation((previous) => ({ ...previous, paymentStatus: result.paymentStatus }))
            setStatus('paid')
          } catch (err) {
            setError(err.message)
            setStatus('saved')
          }
        },
        modal: { ondismiss: () => setStatus('saved') },
      })
      checkout.open()
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  const input = (key) => ({
    value: form[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
    required: ['fullName', 'email', 'phone', 'ticketId'].includes(key),
  })

  return (
    <section id="tickets" className="ticket-stage section relative" style={{ scrollMarginTop: '80px' }}>
      <div className="container">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">08 — Join us</span>
          <h2 className="display display-md mt-6 split-title">Tickets & <em>registration</em></h2>
          <p className="body-copy mt-5">Choose a pass below. Prices are set by the organizing team and update automatically on this page when changed.</p>
        </Reveal>

        {tickets.length ? (
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {tickets.map((ticket, index) => (
              <Reveal key={ticket.id} delay={index * 0.08}>
                <TiltCard className="panel flex h-full flex-col p-7">
                  <div className="flex items-start justify-between gap-3">
                    <TicketIcon size={22} strokeWidth={1.2} className="text-[#EB0028]" />
                    {ticket.badge && <span className="tag !border-[#EB0028] !text-[#F5E6D8]">{ticket.badge}</span>}
                  </div>
                  <h3 className="mt-7 font-display text-2xl text-[#F5E6D8]">{ticket.name}</h3>
                  {ticket.description && <p className="body-copy mt-3 !text-[.85rem]">{ticket.description}</p>}
                  <div className="mt-auto pt-8">
                    <p className="font-display text-4xl text-[#F5E6D8]">{inr(ticket.price)}</p>
                    <p className="mt-1 text-[.62rem] uppercase tracking-[.16em] text-[#A18C84]">Inclusive of applicable taxes</p>
                    <button
                      type="button"
                      disabled={ticket.soldOut || ticket.quantity === 0}
                      onClick={() => setSelected(ticket)}
                      className="btn btn-primary mt-7 w-full disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {ticket.soldOut ? 'Sold out' : 'Register'} <ArrowRight size={15} />
                    </button>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="glass-card mt-12 p-10 text-center">
            <p className="font-display text-2xl">Ticket categories have not been published yet.</p>
            <p className="body-copy mt-3">Check back soon, or contact the team through the details below.</p>
          </Reveal>
        )}

        <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center">
          <ShieldCheck size={16} className="text-[#A18C84]" />
          <p className="text-[.75rem] text-[#A18C84]">Your details are used only for this event registration and are never shown publicly.</p>
        </Reveal>
      </div>

      <Modal open={Boolean(selected)} onClose={close} title={confirmation ? 'Registration received' : `Register — ${selected?.name || ''}`}>
        {status === 'saved' || status === 'paid' || status === 'verifying' ? (
          <div className="text-center">
            <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${status === 'paid' ? 'border-[#F5E6D8] text-[#F5E6D8]' : 'border-[#EB0028] text-[#EB0028]'}`}>
              {status === 'verifying' ? <Loader2 size={24} className="animate-spin" /> : <Check size={24} />}
            </div>
            <h4 className="display mt-6 text-2xl">{status === 'paid' ? 'Payment confirmed' : status === 'verifying' ? 'Verifying payment…' : 'You are registered'}</h4>
            <p className="body-copy mx-auto mt-4 max-w-md" aria-live="polite">
              {status === 'paid'
                ? 'Your payment has been verified. Keep this reference for your records.'
                : status === 'verifying'
                  ? 'Please wait while we verify your payment.'
                  : payment.enabled
                    ? 'Your registration is saved. Complete the payment to confirm your place.'
                    : 'Your registration has been saved and is marked as awaiting payment. The team will contact you with payment instructions.'}
            </p>
            {confirmation && (
              <div className="glass-card mt-7 p-5 text-left">
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <p><span className="text-[#A18C84]">Reference</span><br /><span className="font-mono text-[#F5E6D8]">{confirmation.reference}</span></p>
                  <p><span className="text-[#A18C84]">Pass</span><br /><span className="text-[#F5E6D8]">{confirmation.ticketName}</span></p>
                  <p><span className="text-[#A18C84]">Amount</span><br /><span className="text-[#F5E6D8]">{inr(confirmation.pricePaid)}</span></p>
                  <p><span className="text-[#A18C84]">Status</span><br /><span className="text-[#F5E6D8]">{confirmation.paymentStatus}</span></p>
                </div>
              </div>
            )}
            <button type="button" className="btn btn-ghost mt-7" onClick={close}>Done</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="reg-name">Full name</label>
              <input id="reg-name" className="field" autoComplete="name" placeholder="Your full name" {...input('fullName')} required />
            </div>
            <div>
              <label className="field-label" htmlFor="reg-email">Email</label>
              <input id="reg-email" type="email" className="field" autoComplete="email" placeholder="you@example.com" {...input('email')} required />
            </div>
            <div>
              <label className="field-label" htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" type="tel" className="field" autoComplete="tel" placeholder="+91 00000 00000" {...input('phone')} required />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="reg-org">College / organization (optional)</label>
              <input id="reg-org" className="field" autoComplete="organization" placeholder="Your institution" {...input('organization')} />
            </div>
            <div className="glass-card sm:col-span-2 p-4">
              <p className="text-[.65rem] uppercase tracking-[.16em] text-[#A18C84]">Selected pass</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="font-display text-lg">{selected?.name}</span>
                <span className="font-display text-xl text-[#EB0028]">{inr(selected?.price)}</span>
              </div>
            </div>
            {error && <p className="sm:col-span-2 border-l-2 border-[#EB0028] pl-3 text-sm text-[#F5E6D8]" role="alert">{error}</p>}
            <div className="sm:col-span-2">
              <button type="submit" className="btn btn-primary w-full" disabled={status === 'loading' || status === 'payment'}>
                {status === 'loading' || status === 'payment' ? <><Loader2 size={16} className="animate-spin" /> Please wait…</> : <>Continue <ArrowRight size={16} /></>}
              </button>
              <p className="mt-3 text-center text-[.7rem] text-[#A18C84]">Prices are calculated securely on the server from the live ticket record.</p>
            </div>
          </form>
        )}
      </Modal>
    </section>
  )
}
