import { ArrowUpRight } from 'lucide-react'

const footerLinks = [
  ['About', '#about'], ['Speakers', '#speakers'], ['Event', '#event'], ['Schedule', '#schedule'],
  ['Gallery', '#gallery'], ['Team', '#team'], ['Sponsors', '#sponsors'], ['Contact', '#contact'],
]

export default function Footer({ settings = {} }) {
  const mark = settings.logoText || settings.siteTitle || 'TEDxDBSGU'
  const prefix = mark.toLowerCase().startsWith('tedx') ? mark.slice(0, 4) : ''
  const rest = mark.slice(prefix.length)
  return (
    <footer className="glass-footer relative border-t border-[#3D0E0E] bg-[#0E0E0E]">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <a href="#home" className="flex items-baseline gap-[2px]" aria-label={`${prefix}${rest} — back to top`}>
              <span className="text-2xl font-extrabold tracking-tight text-[#EB0028]">{prefix}</span>
              <span className="text-2xl font-extrabold tracking-tight text-[#F5E6D8]">{rest}</span>
            </a>
            <p className="mt-5 max-w-sm text-[.82rem] leading-relaxed text-[#A18C84]">
              {settings.footerText || 'This independently organized TEDx event is licensed from TED by DBS Global University.'}
            </p>
            <p className="mt-6 text-[.7rem] uppercase tracking-[.18em] text-[#A18C84]">Ideas worth spreading</p>
          </div>

          <div>
            <p className="section-kicker mb-5">Explore</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
              {footerLinks.map(([label, href]) => (
                <li key={label}><a href={href} className="inline-flex min-h-11 items-center text-[.8rem] text-[#A18C84] transition hover:text-[#F5E6D8]">{label}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="section-kicker mb-5">Connect</p>
            {settings.contactEmail ? (
              <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center gap-2 text-[.82rem] text-[#A18C84] transition hover:text-[#F5E6D8]">
                {settings.contactEmail} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ) : (
              <a href="#contact" className="inline-flex min-h-11 items-center gap-2 text-[.82rem] text-[#A18C84] transition hover:text-[#F5E6D8]">
                Contact details pending <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              {Object.entries(settings.social || {}).filter(([, url]) => url).map(([key, url]) => (
                <a key={key} href={url} target="_blank" rel="noreferrer noopener" aria-label={`${key.toUpperCase()} (opens in a new tab)`} className="tag inline-flex min-h-11 items-center hover:!border-[#EB0028]">{key.toUpperCase()}</a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#3D0E0E] pt-6 text-[.7rem] text-[#A18C84] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TEDxDBSGU. All rights reserved.</p>
          <p className="max-w-xl leading-relaxed">
            TEDx is a registered trademark of TED. TEDxDBSGU is independently organized under license from TED and is not affiliated with TED Conferences beyond that license.
          </p>
        </div>
      </div>
    </footer>
  )
}
