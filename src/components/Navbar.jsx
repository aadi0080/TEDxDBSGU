import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { cx } from '../lib/utils'
import useDialogBehavior from '../lib/useDialogBehavior'

const links = [
  ['home', 'Home'],
  ['about', 'About'],
  ['speakers', 'Speakers'],
  ['event', 'Event'],
  ['schedule', 'Schedule'],
  ['gallery', 'Gallery'],
  ['team', 'Team'],
  ['sponsors', 'Sponsors'],
  ['contact', 'Contact'],
]
const menuId = 'site-mobile-navigation'

export default function Navbar({ siteTitle = 'TEDxDBSGU', logoText = 'TEDxDBSGU', registerLink = '#tickets' }) {
  const mark = logoText || 'TEDxDBSGU'
  const prefix = mark.toLowerCase().startsWith('tedx') ? mark.slice(0, 4) : ''
  const rest = mark.slice(prefix.length)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const panelRef = useRef(null)
  const close = useCallback(() => setOpen(false), [])

  useDialogBehavior(open, close, panelRef)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = [...links.map(([id]) => id), 'tickets']
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.2, 0.5] }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !open
  }, [open])

  return (
    <header className={cx('nav', scrolled && 'is-scrolled')}>
      <div className="container nav-inner">
        <a href="#home" className="group flex shrink-0 items-baseline gap-[2px]" aria-label={`${siteTitle} — home`}>
          <span className="font-body text-[1.35rem] font-extrabold tracking-tight text-[#EB0028] transition group-hover:text-[#F5E6D8]">{prefix}</span>
          <span className="font-body text-[1.35rem] font-extrabold tracking-tight text-[#F5E6D8]">{rest}</span>
          <span className="ml-2 hidden h-1 w-1 rounded-full bg-[#EB0028] sm:block" />
        </a>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Main navigation">
          {links.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={cx('nav-link', active === id && 'is-active')}
              aria-current={active === id ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={registerLink}
            className={cx('btn btn-primary hidden !min-h-[42px] !px-5 sm:inline-flex', active === 'tickets' && 'ring-1 ring-[#F5E6D8]/40')}
            aria-current={active === 'tickets' ? 'page' : undefined}
          >
            Register <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#3D0E0E] text-[#F5E6D8] transition hover:border-[#EB0028] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div
        ref={panelRef}
        id={menuId}
        aria-hidden={!open}
        className={cx(
          'absolute inset-x-0 top-full overflow-y-auto border-b border-[#3D0E0E] bg-[#0E0E0E]/98 backdrop-blur-xl transition-[max-height,opacity] duration-300 lg:hidden',
          open ? 'max-h-[calc(100dvh-84px)] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
        )}
      >
        <nav className="container grid gap-1 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" aria-label="Mobile navigation">
          {links.map(([id, label], index) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={close}
              data-autofocus={index === 0 ? '' : undefined}
              aria-current={active === id ? 'page' : undefined}
              className={cx(
                'flex min-h-11 items-center justify-between border-b border-[#3D0E0E]/70 py-3 text-sm transition',
                active === id ? 'border-[#EB0028] text-[#F5E6D8]' : 'border-transparent text-[#F5E6D8] hover:border-[#EB0028]'
              )}
            >
              <span>{label}</span>
              <span className="font-mono text-[.65rem] text-[#A18C84]">0{index + 1}</span>
            </a>
          ))}
          <a href={registerLink} onClick={close} className="btn btn-primary mt-4 w-full">
            Register Now <ArrowUpRight size={15} />
          </a>
        </nav>
      </div>
    </header>
  )
}
