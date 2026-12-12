import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { adminApi } from '../lib/api'
import AdminLayout from './AdminLayout'
import AdminLogin from './AdminLogin'
import ContactManager from './ContactManager'
import Dashboard from './Dashboard'
import GenericManager from './GenericManager'
import HomepageManager from './HomepageManager'
import Registrations from './Registrations'
import SettingsManager from './SettingsManager'
import { managerConfigs } from './configs'

export default function AdminApp() {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    adminApi.session().then((result) => setAdmin(result.admin)).catch(() => setAdmin(null)).finally(() => setChecking(false))
  }, [])

  if (checking) {
    return <div className="admin-root flex min-h-screen items-center justify-center"><Loader2 size={24} className="animate-spin text-[#EB0028]" /></div>
  }

  if (!admin) return <AdminLogin onSuccess={setAdmin} />

  return (
    <Routes>
      <Route element={<AdminLayout admin={admin} onLogout={() => setAdmin(null)} />}>
        <Route index element={<Dashboard />} />
        <Route path="homepage" element={<HomepageManager />} />
        <Route path="speakers" element={<GenericManager config={managerConfigs.speakers} />} />
        <Route path="events" element={<GenericManager config={managerConfigs.events} />} />
        <Route path="schedule" element={<GenericManager config={managerConfigs.schedule} />} />
        <Route path="tickets" element={<GenericManager config={managerConfigs.tickets} />} />
        <Route path="registrations" element={<Registrations />} />
        <Route path="team" element={<GenericManager config={managerConfigs.team} />} />
        <Route path="sponsors" element={<GenericManager config={managerConfigs.sponsors} />} />
        <Route path="gallery" element={<GenericManager config={managerConfigs.gallery} />} />
        <Route path="contact" element={<ContactManager />} />
        <Route path="settings" element={<SettingsManager />} />
        <Route path="admins" element={<GenericManager config={managerConfigs.admins} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
