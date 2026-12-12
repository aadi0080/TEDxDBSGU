export const cx = (...parts) => parts.filter(Boolean).join(' ')

export const inr = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number(value) % 1 ? 2 : 0,
  }).format(Number(value) || 0)

export const isImage = (value) => Boolean(value && /^(https?:\/\/|\/uploads\/|\/assets\/|data:image\/)/i.test(value))

export const socialLabel = (key) => ({
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X / Twitter',
}[key] || key)

export function groupedBy(items, key) {
  return (items || []).reduce((acc, item) => {
    const group = item[key] || 'Other'
    ;(acc[group] ||= []).push(item)
    return acc
  }, {})
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}
