import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Loader2, Save, UploadCloud } from 'lucide-react'
import { adminApi } from '../lib/api'
import { cx } from '../lib/utils'
import ImagePreview from './ImagePreview'

const getPath = (object, path) => path.split('.').reduce((value, key) => (value == null ? value : value[key]), object)

function setPath(object, path, value) {
  const next = { ...object }
  const keys = path.split('.')
  let cursor = next
  keys.forEach((key, index) => {
    if (index === keys.length - 1) cursor[key] = value
    else {
      cursor[key] = { ...(cursor[key] || {}) }
      cursor = cursor[key]
    }
  })
  return next
}

export default function SettingsForm({ title, description, sections }) {
  const { notify } = useOutletContext()
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.settings().then(setSettings).catch((err) => notify(err.message, 'error')).finally(() => setLoading(false))
  }, [])

  const change = (path, value) => {
    setError('')
    setSettings((current) => setPath(current, path, value))
  }

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await adminApi.saveSettings(settings)
      notify('Settings saved. The public website has been updated.')
    } catch (err) {
      setError(err.message)
      notify(err.message, 'error')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center gap-3 p-10 text-sm text-[#A18C84]" role="status" aria-live="polite"><Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading settings…</div>
  if (!settings) return <p className="border-l-2 border-[#EB0028] p-8 pl-4 text-sm text-[#F5E6D8]" role="alert">Settings could not be loaded.</p>

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Website configuration</p>
          <h1 className="display mt-2 text-3xl">{title}</h1>
          <p className="body-copy mt-2 !text-[.85rem]">{description}</p>
        </div>
      </div>

      <form onSubmit={save} className="mt-8 space-y-6 pb-6 sm:pb-28">
        {sections.map((section) => (
          <section key={section.title} className="panel p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-4 border-b border-[#3D0E0E] pb-4">
              <h2 className="font-display text-xl">{section.title}</h2>
              <span className="h-px flex-1 bg-[#3D0E0E]" />
            </div>
            {section.description && <p className="body-copy mb-6 !text-[.82rem]">{section.description}</p>}
            <div className="grid gap-5 sm:grid-cols-2">
              {section.fields.map((field) => {
                const value = getPath(settings, field.path)
                const wide = field.wide || field.type === 'textarea' || field.type === 'image'
                return (
                  <div key={field.path} className={cx(wide && 'sm:col-span-2')}>
                    {field.type === 'image' ? (
                      <>
                        <label className="field-label" htmlFor={`${field.path}-url`}>{field.label}</label>
                        <ImagePreview src={value} label="No image uploaded" className="aspect-[21/9] w-full max-w-xl" />
                        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-dashed border-[#862424] px-4 py-2 text-[.75rem] text-[#A18C84] hover:text-[#F5E6D8]">
                          <UploadCloud size={15} aria-hidden="true" /> Upload image
                          <input type="file" accept="image/*" aria-label={`Upload image for ${field.label}`} className="hidden" onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            try { change(field.path, (await adminApi.upload(file)).url) }
                            catch (err) { setError(err.message) }
                          }} />
                        </label>
                        <input id={`${field.path}-url`} className="field mt-2 !text-[.75rem]" placeholder="Or paste an image URL" aria-label={`${field.label} URL`} value={value || ''} onChange={(e) => change(field.path, e.target.value)} />
                      </>
                    ) : field.type === 'textarea' ? (
                      <>
                        <label className="field-label" htmlFor={field.path}>{field.label}</label>
                        <textarea id={field.path} className="field" rows={field.rows || 4} value={value || ''} onChange={(e) => change(field.path, e.target.value)} />
                      </>
                    ) : (
                      <>
                        <label className="field-label" htmlFor={field.path}>{field.label}</label>
                        <input id={field.path} className="field" type={field.type || 'text'} value={value || ''} onChange={(e) => change(field.path, e.target.value)} placeholder={field.placeholder} />
                      </>
                    )}
                    {field.hint && <p className="mt-1.5 text-[.68rem] text-[#A18C84]">{field.hint}</p>}
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        {error && <p className="border-l-2 border-[#EB0028] pl-3 text-sm text-[#F5E6D8]" role="alert">{error}</p>}
        <div className="flex justify-end sm:sticky sm:bottom-6 sm:z-10 sm:rounded-sm sm:border sm:border-[#3D0E0E] sm:bg-[#0E0100]/95 sm:px-4 sm:py-3 sm:backdrop-blur">
          <button type="submit" className="btn btn-primary !min-h-11" disabled={saving}>
            {saving ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />} Save all changes
          </button>
        </div>
      </form>
    </div>
  )
}
