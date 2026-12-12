import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays, ChevronRight, Handshake, Home, Image, LayoutDashboard,
  LogOut, Mail, Menu, Megaphone, Settings, Ticket, Users, UserCog, X,
} from 'lucide-react'
import { adminApi } from '../lib/api'
import { cx } from '../lib/utils'
import useDialogBehavior from '../lib/useDialogBehavior'

const MOBILE_QUERY = '(max-width: 1023px)'

const sections = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { path: 'homepage', label: 'Homepage', icon: Home },
  { path: 'speakers', label: 'Speakers', icon: Megaphone },
  { path: 'events', label: 'Events', icon: CalendarDays },
  { path: 'schedule', label: 'Schedule', icon: CalendarDays },
  { path: 'tickets', label: 'Tickets', icon: Ticket },
  { path: 'registrations', label: 'Registrations', icon: Users },
  { path: 'team', label: 'Team', icon: UserCog },
  { path: 'sponsors', label: 'Sponsors', icon: Handshake },
  { path: 'gallery', label: 'Gallery', icon: Image },
  { path: 'contact', label: 'Contact info', icon: Mail },
  { path: 'settings', label: 'Website settings', icon: Settings },
  { path: 'admins', label: 'Admin users', icon: UserCog },
]

export default function AdminLayout({ admin, onLogout }) {
  const [open, setOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches)
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const drawerRef = useRef(null)
  const drawerOpen = isMobile && open

  useDialogBehavior(drawerOpen, () => setOpen(false), drawerRef)

  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const onChange = (event) => {
      setIsMobile(event.matches)
      if (!event.matches) setOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(id)
  }, [toast])

  const notify = (message, type = 'success') => setToast({ message, type, id: Date.now() })
  const logout = async () => {
    await adminApi.logout().catch(() => {})
    onLogout()
    navigate('/admin', { replace: true })
  }

  const current = sections.find((section) => section.path === location.pathname.replace('/admin/', '').replace('/admin', '')) || sections[0]

  return (
    <div className="admin-root flex">
      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-[#0E0100]/80 lg:hidden" aria-hidden="true" onClick={() => setOpen(false)} />
      )}

      <aside
        id="admin-drawer"
        ref={drawerRef}
        tabIndex={-1}
        role={drawerOpen ? 'dialog' : undefined}
        aria-modal={drawerOpen ? true : undefined}
        aria-label={drawerOpen ? 'Admin navigation menu' : undefined}
        className={cx(
          'admin-sidebar fixed inset-y-0 left-0 z-50 flex flex-col overflow-y-auto transition-transform lg:sticky lg:top-0 lg:h-screen lg:visible lg:translate-x-0',
          drawerOpen ? 'translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-[#3D0E0E] px-6 py-5">
          <Link to="/admin" className="flex items-baseline gap-[2px]"><span className="text-xl font-extrabold text-[#EB0028]">TEDx</span><span className="text-xl font-extrabold text-[#F5E6D8]">DBSGU</span></Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            data-autofocus
            className="flex min-h-11 min-w-11 items-center justify-center rounded-sm text-[#A18C84] hover:text-[#F5E6D8] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 pb-3 pt-5">
          <p className="text-[.6rem] font-bold uppercase tracking-[.24em] text-[#A18C84]">Management console</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 pb-5" aria-label="Admin sections">
          {sections.map(({ path, label, icon: Icon, end }) => (
            <NavLink
              key={label}
              to={`/admin${path ? `/${path}` : ''}`}
              end={end}
              className={({ isActive }) => cx('admin-nav-item !min-h-11', isActive && 'is-active')}
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[#3D0E0E] p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#862424]/30 font-display text-sm text-[#F5E6D8]">{admin.name?.[0] || 'A'}</span>
            <div className="min-w-0"><p className="truncate text-[.8rem] text-[#F5E6D8]">{admin.name}</p><p className="truncate text-[.65rem] text-[#A18C84]">{admin.role}</p></div>
          </div>
          <button type="button" onClick={logout} className="admin-nav-item !min-h-11 !text-[#F5E6D8]"><LogOut size={16} aria-hidden="true" /> Logout</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="admin-header sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[#3D0E0E] px-4 backdrop-blur sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#3D0E0E] text-[#F5E6D8] lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-drawer"
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <nav className="flex items-center gap-2 text-[.72rem] uppercase tracking-[.14em] text-[#A18C84]" aria-label="Breadcrumb">
            <span className="sr-only">Current page: </span>
            Admin <ChevronRight size={13} aria-hidden="true" /> <span className="text-[#F5E6D8]">{current.label}</span>
          </nav>
          <div className="ml-auto hidden items-center gap-2 text-[.7rem] text-[#A18C84] sm:flex"><span className="h-2 w-2 rounded-full bg-[#EB0028]" /> Secure session</div>
        </header>
        <main className="admin-main relative mx-auto max-w-[1400px] px-4 py-8 sm:px-8 sm:py-10">
          <Outlet context={{ admin, notify }} />
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          <span className="sr-only">{toast.type === 'error' ? 'Error: ' : 'Success: '}</span>
          <span className={cx('block font-semibold', 'text-[#F5E6D8]')}>
            {toast.type === 'error' ? 'Something went wrong' : 'Saved'}
          </span>
          <span className="mt-1 block text-[#A18C84]">{toast.message}</span>
        </div>
      )}
    </div>
  )
}
