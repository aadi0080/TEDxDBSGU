import { ArrowUpRight, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import Reveal from './Reveal'

const icons = { instagram: Instagram, linkedin: Linkedin, youtube: Youtube, x: ArrowUpRight }

export default function Contact({ contact = {}, settings = {}, registrationLink = '#tickets' }) {
  const email = settings.contactEmail || 'Official email to be announced'
  const hasEmail = email.includes('@')
  const social = settings.social || {}
  const links = Object.entries(social).filter(([, url]) => url)

  return (
    <section id="contact" className="section overflow-hidden border-t border-[#3D0E0E]">
      <span className="contact-aura" aria-hidden="true" />
      <div className="container grid gap-12 lg:grid-cols-[1fr_.9fr] lg:gap-20">
        <Reveal>
          <span className="eyebrow">09 — Say hello</span>
          <h2 className="display display-md mt-6 split-title">{contact.heading || 'Get in touch'}</h2>
          <p className="body-copy mt-5 max-w-lg">{contact.description || 'Official contact details will be published here once confirmed.'}</p>

          <div className="mt-10 space-y-5">
            {hasEmail ? (
              <a href={`mailto:${email}`} className="flex min-h-11 items-center gap-4 text-[#F5E6D8] transition hover:underline">
                <Mail size={18} strokeWidth={1.4} className="text-[#EB0028]" aria-hidden="true" />
                <span className="text-sm">{email}</span>
              </a>
            ) : (
              <p className="flex items-center gap-4 text-sm text-[#A18C84]">
                <Mail size={18} strokeWidth={1.4} className="text-[#A18C84]" aria-hidden="true" />
                {email}
              </p>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="flex min-h-11 items-center gap-4 text-sm text-[#F5E6D8] transition hover:underline">
                <Phone size={18} strokeWidth={1.4} className="text-[#EB0028]" aria-hidden="true" />
                {contact.phone}
              </a>
            )}
            <p className="flex items-start gap-4 text-sm text-[#F5E6D8]"><MapPin size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[#EB0028]" aria-hidden="true" />{contact.address || 'DBS Global University'}</p>
          </div>

          {links.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-3">
              {links.map(([key, url]) => {
                const Icon = icons[key] || ArrowUpRight
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer noopener" aria-label={`${key.toUpperCase()} (opens in a new tab)`} className="btn btn-ghost !min-h-[42px] !px-4">
                    <Icon size={14} aria-hidden="true" /> {key.toUpperCase()}
                  </a>
                )
              })}
            </div>
          )}
        </Reveal>

        <Reveal delay={0.12} className="relative">
          <div className="panel flex h-full min-h-[360px] flex-col justify-between overflow-hidden p-9">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#EB0028]/10 blur-3xl" aria-hidden="true" />
            <p className="section-kicker relative">Be part of it</p>
            <div className="relative">
              <p className="font-display text-3xl leading-tight text-[#F5E6D8] sm:text-4xl">One idea can change the room. Yours could change the day.</p>
              <p className="body-copy mt-5">Register your interest and follow this page for official announcements.</p>
            </div>
            <a href={registrationLink} className="btn btn-primary relative mt-9 w-fit">
              Register now <ArrowUpRight size={16} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
