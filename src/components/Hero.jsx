import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { isImage } from '../lib/utils'

const defaultHero = {
  eyebrow: 'An independently organized TED event',
  headingLineOne: 'IDEAS',
  headingLineTwo: 'WORTH',
  headingLineThree: 'SPREADING',
  theme: 'Official event theme — to be announced',
  description: 'A curated stage for voices that challenge the ordinary.',
  primaryCtaLabel: 'Register Now',
  primaryCtaLink: '#tickets',
  secondaryCtaLabel: 'Explore Event',
  secondaryCtaLink: '#event',
}

export default function Hero({ hero = {}, event = {}, siteTitle }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 720], ['0%', reduce ? '0%' : '18%'])
  const opacity = useTransform(scrollY, [0, 720], [1, reduce ? 1 : 0.35])

  const data = { ...defaultHero, ...hero }
  const bg = isImage(data.image) ? data.image : '/assets/hero-art.svg'
  const enter = (delay) => ({ initial: reduce ? false : { opacity: 0, y: 34 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: [0.21, 0.7, 0.25, 1] } })
  const date = event.date || 'Date to be announced'
  const venue = event.venue || 'Venue to be announced'

  return (
    <section id="home" className="hero">
      <motion.div className="hero-bg" style={{ y, opacity, backgroundImage: `url("${bg}")` }} aria-hidden="true" />
      <div className="hero-veil" aria-hidden="true" />
      <div className="hero-orb -right-40 top-10" aria-hidden="true" />
      <div className="hero-orb -left-52 bottom-0 opacity-50" aria-hidden="true" />
      <div className="hero-stage" aria-hidden="true">
        <span className="hero-grid" />
        <span className="hero-ring hero-ring--one" />
        <span className="hero-ring hero-ring--two" />
        <span className="hero-ring hero-ring--three" />
        <span className="hero-beam" />
      </div>

      <div className="container relative z-[2] w-full">
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <motion.div {...enter(0.1)} className="mb-8 flex flex-wrap items-center gap-4">
              <span className="eyebrow">{data.eyebrow}</span>
              <span className="tag !border-[#862424] !text-[#F5E6D8]">DBS Global University</span>
            </motion.div>

            <h1 className="display display-xl uppercase">
              {[data.headingLineOne, data.headingLineTwo, data.headingLineThree].map((line, index) => (
                <span className="hero-title-line" key={index}>
                  <motion.span
                    className={index === 2 ? 'hero-title-accent' : ''}
                    initial={reduce ? false : { y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 1.05, delay: 0.18 + index * 0.12, ease: [0.21, 0.7, 0.25, 1] }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div {...enter(0.6)} className="mt-9 max-w-2xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-[#EB0028]" />
                <p className="text-[.7rem] font-bold uppercase tracking-[.22em] text-[#F5E6D8]">{data.theme}</p>
              </div>
              <p className="body-copy max-w-xl">{data.description}</p>

              <div className="mt-9 flex flex-wrap gap-3">
                <a href={data.primaryCtaLink} className="btn btn-primary">
                  {data.primaryCtaLabel} <ArrowUpRight size={16} />
                </a>
                <a href={data.secondaryCtaLink} className="btn btn-ghost">
                  {data.secondaryCtaLabel} <ArrowDown size={15} />
                </a>
              </div>

              <dl className="mt-8 grid gap-4 border-t border-[#3D0E0E] pt-5 text-sm sm:grid-cols-2 lg:hidden">
                <div className="flex items-start gap-3">
                  <CalendarDays size={17} className="mt-0.5 shrink-0 text-[#EB0028]" aria-hidden="true" />
                  <div><dt className="text-[.62rem] uppercase tracking-[.2em] text-[#A18C84]">Date</dt><dd className="mt-1 font-display text-base text-[#F5E6D8]">{date}</dd></div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-[#EB0028]" aria-hidden="true" />
                  <div><dt className="text-[.62rem] uppercase tracking-[.2em] text-[#A18C84]">Venue</dt><dd className="mt-1 font-display text-base text-[#F5E6D8]">{venue}</dd></div>
                </div>
              </dl>
            </motion.div>
          </div>

          <motion.aside {...enter(0.8)} className="glass-card hidden p-6 lg:block" aria-label="Event details">
            <p className="section-kicker mb-5">The edition</p>
            <div className="space-y-6">
              <div>
                <p className="text-[.62rem] uppercase tracking-[.2em] text-[#A18C84]">Date</p>
                <p className="mt-1 font-display text-lg text-[#F5E6D8]">{date}</p>
              </div>
              <div>
                <p className="text-[.62rem] uppercase tracking-[.2em] text-[#A18C84]">Venue</p>
                <p className="mt-1 flex items-start gap-2 font-display text-lg text-[#F5E6D8]">
                  <MapPin size={15} className="mt-1 shrink-0 text-[#EB0028]" aria-hidden="true" />
                  {venue}
                </p>
              </div>
              <div className="pt-2">
                <div className="hero-line" />
                <p className="mt-4 text-[.62rem] uppercase leading-relaxed tracking-[.18em] text-[#A18C84]">
                  {siteTitle} · An independently organized TED event
                </p>
              </div>
            </div>
          </motion.aside>
        </div>

        <motion.div {...enter(1)} className="mt-14 flex items-end justify-between border-t border-[#3D0E0E]/80 pt-5">
          <span className="scroll-cue"><i aria-hidden="true" /> Scroll to discover</span>
          <span className="hidden font-mono text-[.65rem] uppercase tracking-[.2em] text-[#A18C84] sm:block">01 / 10</span>
        </motion.div>
      </div>
    </section>
  )
}
