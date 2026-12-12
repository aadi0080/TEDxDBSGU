import { useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { KeyRound, Loader2 } from 'lucide-react'
import { adminApi } from '../lib/api'
import SettingsForm from './SettingsForm'

function ChangePassword() {
  const { notify } = useOutletContext()
  const [current, setCurrent] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await adminApi.forgotPassword(current)
      setMessage('A reset token has been generated. Use the Forgot password flow on the sign-in screen to complete the change.')
      notify('Reset token generated. Check the server response or console in development.')
    } catch (err) {
      notify(err.message, 'error')
    } finally { setBusy(false) }
  }

  return (
    <section className="panel mt-6 p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-4 border-b border-[#3D0E0E] pb-4">
        <KeyRound size={19} className="text-[#EB0028]" aria-hidden="true" />
        <h2 className="font-display text-xl">Account security</h2>
      </div>
      <form onSubmit={submit} className="grid max-w-xl gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="current-email">Account email</label>
          <input id="current-email" type="email" className="field" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Your admin email" required />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-ghost" disabled={busy}>{busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : null} Generate password reset token</button>
          <p className="mt-3 text-[.72rem] leading-relaxed text-[#A18C84]">This generates a reset token; it does not change your password directly. Use the token in the Forgot password flow on the sign-in screen. Production deployments should connect an email provider so reset links can be delivered securely.</p>
          {message && <p className="mt-3 text-sm text-[#F5E6D8]" role="status" aria-live="polite">{message}</p>}
        </div>
      </form>
    </section>
  )
}

export default function SettingsManager() {
  return (
    <div>
      <SettingsForm
        title="Website settings"
        description="Global settings: branding, SEO, footer and social links."
        sections={[
          {
            title: 'Branding',
            fields: [
              { path: 'siteTitle', label: 'Website title' },
              { path: 'logoText', label: 'Logo text' },
              { path: 'favicon', label: 'Favicon URL' },
              { path: 'registrationLink', label: 'Global registration link' },
              { path: 'footerText', label: 'Footer text', type: 'textarea', wide: true },
            ],
          },
          {
            title: 'Social media',
            description: 'Leave a field blank to hide that link everywhere.',
            fields: [
              { path: 'social.instagram', label: 'Instagram URL' },
              { path: 'social.linkedin', label: 'LinkedIn URL' },
              { path: 'social.youtube', label: 'YouTube URL' },
              { path: 'social.x', label: 'X / Twitter URL' },
            ],
          },
          {
            title: 'Search engine settings',
            fields: [
              { path: 'seo.title', label: 'SEO title', wide: true },
              { path: 'seo.description', label: 'SEO description', type: 'textarea', wide: true },
            ],
          },
        ]}
      />
      <ChangePassword />
    </div>
  )
}
