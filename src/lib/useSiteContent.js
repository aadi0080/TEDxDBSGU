import { useCallback, useEffect, useState } from 'react'
import { publicApi } from './api'

const emptyContent = {
  settings: {
    siteTitle: 'TEDxDBSGU',
    logoText: 'TEDxDBSGU',
    contactEmail: '',
    registrationLink: '#tickets',
    social: {},
    seo: { title: 'TEDxDBSGU', description: '' },
    hero: {},
    about: {},
    event: {},
    contact: {},
    footerText: '',
    favicon: '/favicon.svg',
  },
  speakers: [],
  events: [],
  schedule: [],
  team: [],
  sponsors: [],
  gallery: [],
  tickets: [],
}

function mergeSettings(defaults, incoming) {
  if (!incoming) return defaults
  const out = { ...defaults }
  for (const [key, value] of Object.entries(incoming)) {
    out[key] = value && typeof value === 'object' && !Array.isArray(value)
      ? { ...(defaults[key] || {}), ...value }
      : value
  }
  return out
}

export function useSiteContent() {
  const [content, setContent] = useState(emptyContent)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const data = await publicApi.content()
      const next = { ...emptyContent, ...data }
      next.settings = mergeSettings(emptyContent.settings, data.settings)
      setContent(next)
      setError('')
      document.title = data.settings?.seo?.title || next.settings.siteTitle || 'TEDxDBSGU'
      const icon = document.querySelector("link[rel='icon']")
      if (icon && data.settings?.favicon) icon.href = data.settings.favicon
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { content, loading, error, refresh }
}
