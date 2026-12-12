import { ArrowUpRight, CalendarDays, Clock3, MapPin, Sparkles } from 'lucide-react'
import Reveal from './Reveal'
import { isImage } from '../lib/utils'

export default function EventExperience({ event = {}, registrationLink = '#tickets', schedule = [] }) {
  const banner = isImage(event.banner) ? event.banner : '/assets/hero-art.svg'
  const details = [
    { icon: CalendarDays, label: 'Date', value: event.date },
    { icon: Clock3, label: 'Time', value: event.time },
    { icon: MapPin, label: 'Venue', value: event.venue },
  ]

  return (
    <section id="event" className="section relative overflow-hidden">
      <div className="event-banner absolute inset-0 opacity-30" style={{ backgroundImage: `url("${banner}")`, backgroundSize: 'cover', backgroundPosition: 'center' }} aria-hidden="true" />
      <div className="event-veil absolute inset-0" aria-hidden="true" />
      <span className="event-orbit" aria-hidden="true" />
      <div className="container relative">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">03 — The experience</span>
          <h2 className="display display-md mt-6 split-title">{event.theme || 'The event'}</h2>
          <p className="body-copy mt-6 max-w-2xl">{event.description || 'Event details will be announced here.'}</p>
        </Reveal>

        <div className="mt-12 grid gap-px overflow-hidden border border-[#3D0E0E] bg-[#3D0E0E] sm:grid-cols-3">
          {details.map(({ icon: Icon, label, value }, i) => (
            <Reveal key={label} delay={i * 0.08} className="glass-card p-7">
              <Icon size={20} strokeWidth={1.3} className="mb-5 text-[#EB0028]" />
              <p className="section-kicker mb-2">{label}</p>
              <p className="font-display text-lg text-[#F5E6D8]">{value || 'To be announced'}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-16">
          <Reveal>
            <div className="mb-6 flex items-center gap-3">
              <Sparkles size={18} className="text-[#EB0028]" />
              <h3 className="font-display text-lg text-[#F5E6D8]">Highlights</h3>
            </div>
            {event.highlights ? (
              <ul className="space-y-4">
                {event.highlights.split('\n').filter(Boolean).map((line, i) => (
                  <li key={i} className="flex gap-4 border-b border-[#3D0E0E] pb-4 text-[.92rem] leading-relaxed text-[#A18C84]">
                    <span className="font-mono text-[.7rem] text-[#A18C84]">{String(i + 1).padStart(2, '0')}</span>
                    {line.replace(/^[-•]\s*/, '')}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="body-copy">Curated talks, performances and conversations will be announced here.</p>
            )}
          </Reveal>

          <Reveal delay={0.12}>
            <div className="panel p-8">
              <p className="section-kicker mb-4">At a glance</p>
              <div className="grid grid-cols-3 gap-4 border-y border-[#3D0E0E] py-7">
                <div><p className="stat-value">{schedule.length || '—'}</p><p className="mt-2 text-[.62rem] uppercase tracking-[.16em] text-[#A18C84]">Sessions</p></div>
                <div><p className="stat-value">TEDx</p><p className="mt-2 text-[.62rem] uppercase tracking-[.16em] text-[#A18C84]">Format</p></div>
                <div><p className="stat-value">1</p><p className="mt-2 text-[.62rem] uppercase tracking-[.16em] text-[#A18C84]">Stage</p></div>
              </div>
              <a href={registrationLink} className="btn btn-primary mt-8 w-full">
                Secure your place <ArrowUpRight size={16} />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
