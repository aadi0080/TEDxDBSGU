import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Loader2, Pencil, Plus, Search, Trash2, UploadCloud } from 'lucide-react'
import { adminApi } from '../lib/api'
import { cx, inr } from '../lib/utils'
import useDialogBehavior from '../lib/useDialogBehavior'
import ConfirmDialog from './ConfirmDialog'
import ImagePreview from './ImagePreview'

const rowLabel = (row) => row.name || row.title || row.reference || row.id

function Field({ field, value, onChange }) {
  const setValue = (next) => onChange(field.key, next)
  const common = { id: `f-${field.key}`, className: 'field' }

  if (field.type === 'textarea') {
    return <div><label className="field-label" htmlFor={common.id}>{field.label}</label><textarea {...common} rows={field.rows || 4} value={value ?? ''} onChange={(e) => setValue(e.target.value)} placeholder={field.placeholder} required={field.required} /></div>
  }
  if (field.type === 'number') {
    return <div><label className="field-label" htmlFor={common.id}>{field.label}</label><input {...common} type="number" min={field.min ?? 0} step={field.step || '1'} value={value ?? ''} onChange={(e) => setValue(e.target.value)} placeholder={field.placeholder} required={field.required} /></div>
  }
  if (field.type === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-4 border border-[#3D0E0E] bg-[#0E0100]/50 p-4">
        <span><span className="field-label !mb-1">{field.label}</span><span className="block text-[.72rem] text-[#A18C84]">{field.hint}</span></span>
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => setValue(e.target.checked)} className="h-4 w-4 accent-[#E8192C]" />
      </label>
    )
  }
  if (field.type === 'select') {
    return (
      <div><label className="field-label" htmlFor={common.id}>{field.label}</label>
        <select {...common} value={value ?? ''} onChange={(e) => setValue(e.target.value)} required={field.required}>
          {!field.required && <option value="">— None —</option>}
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
    )
  }
  if (field.type === 'image') {
    return (
      <div>
        <label className="field-label" htmlFor={common.id}>{field.label}</label>
        <ImagePreview src={value} label={field.label} />
        <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[#862424] bg-[#0E0100]/40 px-4 py-3 text-[.75rem] text-[#A18C84] transition hover:border-[#EB0028] hover:text-[#F5E6D8]">
          <UploadCloud size={16} aria-hidden="true" /> Upload image
          <input id={common.id} type="file" accept="image/*" aria-label={`Upload image for ${field.label}`} className="hidden" onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            try {
              const result = await adminApi.upload(file)
              setValue(result.url)
            } catch (err) { onChange('__uploadError', err.message) }
          }} />
        </label>
        <input className="field mt-2 !text-[.75rem]" placeholder="Or paste an image URL" aria-label={`${field.label} URL`} value={value ?? ''} onChange={(e) => setValue(e.target.value)} />
      </div>
    )
  }
  if (field.type === 'social') {
    return (
      <div>
        <p className="field-label">Social media links</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {['instagram', 'linkedin', 'youtube', 'x'].map((key) => (
            <input key={key} className="field !text-[.78rem]" placeholder={`${key} URL`} aria-label={`${key} URL`} value={value?.[key] || ''} onChange={(e) => setValue({ ...(value || {}), [key]: e.target.value })} />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div><label className="field-label" htmlFor={common.id}>{field.label}</label>
      <input {...common} type={field.type === 'password' ? 'password' : field.type === 'email' ? 'email' : field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'} value={value ?? ''} onChange={(e) => setValue(e.target.value)} placeholder={field.placeholder} required={field.required} minLength={field.minLength} />
    </div>
  )
}

export default function GenericManager({ config }) {
  const { notify } = useOutletContext()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(undefined)
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const formRef = useRef(null)
  const titleId = useId()
  const searchId = useId()
  const formOpen = editing !== undefined

  useDialogBehavior(formOpen, () => setEditing(undefined), formRef)

  const load = async () => {
    setLoading(true)
    setLoadError('')
    try { setRows(await adminApi.list(config.resource)) }
    catch (err) { setLoadError(err.message); notify(err.message, 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [config.resource])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return rows
    return rows.filter((row) => Object.values(row).some((value) => typeof value === 'string' && value.toLowerCase().includes(term)))
  }, [rows, search])

  const openCreate = () => {
    setDraft({ ...(config.defaults || {}) })
    setFormError('')
    setEditing(null)
  }
  const openEdit = (row) => {
    setDraft({ ...row })
    setFormError('')
    setEditing(row)
  }
  const change = (key, value) => {
    setFormError('')
    if (key === '__uploadError') return setFormError(value)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    const payload = { ...draft }
    delete payload.id
    delete payload.createdAt
    delete payload.updatedAt
    if (config.resource === 'adminUsers' && !payload.password) delete payload.password
    try {
      if (editing) {
        await adminApi.update(config.resource, editing.id, payload)
        notify(`${config.singular} updated.`)
      } else {
        await adminApi.create(config.resource, payload)
        notify(`${config.singular} created.`)
      }
      setEditing(undefined)
      await load()
    } catch (err) {
      setFormError(err.message)
      notify(err.message, 'error')
    } finally { setSaving(false) }
  }

  const togglePublished = async (row) => {
    try {
      await adminApi.update(config.resource, row.id, { published: !row.published })
      notify(row.published ? 'Hidden from the website.' : 'Published to the website.')
      load()
    } catch (err) { notify(err.message, 'error') }
  }

  const remove = async () => {
    try {
      await adminApi.remove(config.resource, deleting.id)
      notify(`${config.singular} deleted.`)
      setDeleting(null)
      load()
    } catch (err) { notify(err.message, 'error') }
  }

  const renderCell = (row, column) => {
    const value = row[column.key]
    if (column.type === 'image') return <ImagePreview src={value} className="h-10 w-14 rounded-sm" />
    if (column.type === 'money') return <span className="text-[#F5E6D8]">{inr(value)}</span>
    if (column.type === 'status') return value ? <span className="badge badge-live">Live</span> : <span className="badge badge-hidden">Hidden</span>
    if (value === true || value === false) return <span className="badge badge-hidden">{value ? 'Yes' : 'No'}</span>
    return <span className={column.primary ? 'text-[#F5E6D8]' : ''}>{value || '—'}</span>
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Content management</p>
          <h1 className="display mt-2 text-3xl">{config.title}</h1>
          <p className="body-copy mt-2 !text-[.85rem]">{config.description}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary !min-h-11"><Plus size={15} aria-hidden="true" /> Add {config.singular}</button>
      </div>

      <div className="panel mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#3D0E0E] p-4">
          <div className="relative min-w-[220px] flex-1">
            <label className="sr-only" htmlFor={searchId}>Search {config.title}</label>
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18C84]" aria-hidden="true" />
            <input id={searchId} className="field !pl-9" placeholder={`Search ${config.title.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <span className="text-[.7rem] uppercase tracking-[.14em] text-[#A18C84]" aria-live="polite">{filtered.length} records</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center" role="status" aria-live="polite">
            <Loader2 size={22} className="animate-spin text-[#A18C84]" aria-hidden="true" />
            <p className="text-sm text-[#F5E6D8]">Loading {config.title.toLowerCase()}…</p>
            <p className="max-w-sm text-[.72rem] text-[#A18C84]">Please wait while the latest records are fetched.</p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center" role="alert">
            <p className="text-sm text-[#F5E6D8]">Could not load {config.title.toLowerCase()}.</p>
            <p className="max-w-md text-[.75rem] text-[#A18C84]">{loadError}</p>
            <button type="button" onClick={load} className="btn btn-ghost !min-h-11">Try again</button>
          </div>
        ) : filtered.length ? (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <caption className="sr-only">{config.title} records. Use the row buttons to edit or delete a {config.singular}.</caption>
              <thead><tr>
                {config.columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}
                <th className="text-right" scope="col">Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((column) => <td key={column.key}>{renderCell(row, column)}</td>)}
                    <td>
                      <div className="flex justify-end gap-2">
                        {'published' in row && (
                          <button type="button" onClick={() => togglePublished(row)} className={cx('inline-flex min-h-11 items-center rounded-sm border px-3 text-[.65rem] uppercase tracking-wider', row.published ? 'border-[#EB0028] text-[#F5E6D8]' : 'border-[#3D0E0E] text-[#A18C84]')} aria-label={`${row.published ? 'Hide' : 'Publish'} ${config.singular}: ${rowLabel(row)}`}>
                            {row.published ? 'Live' : 'Hidden'}
                          </button>
                        )}
                        <button type="button" onClick={() => openEdit(row)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#3D0E0E] p-2 text-[#A18C84] hover:border-[#862424] hover:text-[#F5E6D8]" aria-label={`Edit ${config.singular}: ${rowLabel(row)}`}><Pencil size={14} aria-hidden="true" /></button>
                        <button type="button" onClick={() => setDeleting(row)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-[#3D0E0E] p-2 text-[#A18C84] hover:border-[#EB0028] hover:text-[#EB0028]" aria-label={`Delete ${config.singular}: ${rowLabel(row)}`}><Trash2 size={14} aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3D0E0E] text-[#A18C84]"><Search size={18} aria-hidden="true" /></span>
            <p className="text-sm text-[#F5E6D8]">{rows.length ? `No ${config.title.toLowerCase()} match your search` : `No ${config.title.toLowerCase()} yet`}</p>
            <p className="max-w-sm text-[.75rem] text-[#A18C84]">{rows.length ? 'Try a different search term.' : `Add the first ${config.singular} to get started.`}</p>
            {!rows.length && <button type="button" onClick={openCreate} className="btn btn-ghost !min-h-11">Add {config.singular}</button>}
          </div>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#0E0100]/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setEditing(undefined)}>
          <div
            ref={formRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="my-6 w-full max-w-3xl border border-[#862424] bg-[#370D0D]"
          >
            <form onSubmit={save}>
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#3D0E0E] bg-[#370D0D] px-6 py-4">
                <h2 id={titleId} className="font-display text-xl">{editing ? `Edit ${config.singular}` : `Add ${config.singular}`}</h2>
                <button type="button" onClick={() => setEditing(undefined)} data-autofocus className="inline-flex min-h-11 min-w-11 items-center justify-center text-2xl leading-none text-[#A18C84] hover:text-[#F5E6D8]" aria-label="Close dialog">×</button>
              </div>
              <div className="grid max-h-[68vh] gap-5 overflow-y-auto px-6 py-6 sm:grid-cols-2">
                {config.fields.map((field) => (
                  <div key={field.key} className={cx(field.wide && 'sm:col-span-2')}><Field field={field} value={draft[field.key]} onChange={change} /></div>
                ))}
                {formError && <p className="sm:col-span-2 border-l-2 border-[#EB0028] pl-3 text-sm text-[#F5E6D8]" role="alert">{formError}</p>}
              </div>
              <div className="flex justify-end gap-3 border-t border-[#3D0E0E] px-6 py-4">
                <button type="button" onClick={() => setEditing(undefined)} className="btn btn-ghost !min-h-11">Cancel</button>
                <button type="submit" className="btn btn-primary !min-h-11" disabled={saving}>{saving ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : null} Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete this ${config.singular}?`}
        message="This action cannot be undone. The record will be removed from the website immediately."
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </div>
  )
}
