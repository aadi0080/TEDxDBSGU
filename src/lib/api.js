const BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export async function request(path, { method = 'GET', body, headers = {}, ...rest } = {}) {
  const options = {
    method,
    credentials: 'same-origin',
    headers: { ...headers },
    ...rest,
  }
  if (body !== undefined && !(body instanceof FormData)) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  } else if (body instanceof FormData) {
    options.body = body
  }

  let response
  try {
    response = await fetch(`${BASE}${path}`, options)
  } catch {
    throw new Error('Unable to connect to the server. Please check your connection and try again.')
  }

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : await response.text()
  if (!response.ok) {
    const error = new Error(payload?.error || `Request failed (${response.status})`)
    error.status = response.status
    error.details = payload?.details
    throw error
  }
  return payload
}

export const publicApi = {
  content: () => request('/content'),
  register: (data) => request('/registrations', { method: 'POST', body: data }),
  paymentConfig: () => request('/payments/config'),
  createPaymentOrder: (registrationId) => request('/payments/create-order', { method: 'POST', body: { registrationId } }),
  verifyPayment: (data) => request('/payments/verify', { method: 'POST', body: data }),
}

export const adminApi = {
  session: () => request('/admin/session'),
  login: (email, password) => request('/admin/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/admin/logout', { method: 'POST' }),
  forgotPassword: (email) => request('/admin/password/forgot', { method: 'POST', body: { email } }),
  resetPassword: (token, password) => request('/admin/password/reset', { method: 'POST', body: { token, password } }),
  overview: () => request('/admin/overview'),
  settings: () => request('/admin/settings'),
  saveSettings: (data) => request('/admin/settings', { method: 'PUT', body: data }),
  list: (resource) => request(`/admin/${resource}`),
  get: (resource, id) => request(`/admin/${resource}/${id}`),
  create: (resource, data) => request(`/admin/${resource}`, { method: 'POST', body: data }),
  update: (resource, id, data) => request(`/admin/${resource}/${id}`, { method: 'PUT', body: data }),
  remove: (resource, id) => request(`/admin/${resource}/${id}`, { method: 'DELETE' }),
  upload: async (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/admin/upload', { method: 'POST', body: form })
  },
  exportRegistrations: () => `${BASE}/admin/registrations/export.csv`,
}
