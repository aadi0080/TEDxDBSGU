import express from 'express'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import {
  RESOURCES,
  bootstrapAdmin,
  create,
  createAdmin,
  find,
  findAdminByEmail,
  findAdminById,
  getCollection,
  getSettings,
  hashPassword,
  list,
  nextOrder,
  persist,
  publicContent,
  remove,
  sanitizeAdmin,
  update,
  updateSettings,
  verifyAdmin,
} from './store.js'
import {
  clearSession,
  createResetToken,
  issueSession,
  readSession,
  requireAdmin,
  requireRole,
  verifyResetToken,
} from './auth.js'

bootstrapAdmin()

const app = express()
const PORT = Number(process.env.PORT) || 4000
const UPLOAD_DIR = path.join(process.cwd(), 'server', 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

app.disable('x-powered-by')
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    maxAge: '7d',
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff')
    },
  })
)

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
})

const socialSchema = z.object({
  instagram: z.string().max(300).optional(),
  linkedin: z.string().max(300).optional(),
  youtube: z.string().max(300).optional(),
  x: z.string().max(300).optional(),
})

const text = (max = 2000) => z.string().max(max).trim()
const optionalText = (max = 2000) => text(max).optional().default('')
const image = optionalText(500)
const published = z.boolean().optional().default(true)
const orderNum = z.coerce.number().int().min(0).max(100000).optional()

const schemas = {
  speakers: z.object({
    name: text(120),
    profession: optionalText(160),
    designation: optionalText(160),
    bio: optionalText(4000),
    image,
    social: socialSchema.optional().default({}),
    featured: z.boolean().optional().default(false),
    order: orderNum,
    published,
  }),
  events: z.object({
    title: text(160),
    theme: optionalText(200),
    description: optionalText(5000),
    date: optionalText(160),
    time: optionalText(160),
    venue: optionalText(200),
    banner: image,
    highlights: optionalText(3000),
    order: orderNum,
    published,
  }),
  schedule: z.object({
    title: text(160),
    startTime: optionalText(40),
    endTime: optionalText(40),
    speaker: optionalText(160),
    description: optionalText(3000),
    category: optionalText(80),
    order: orderNum,
    published,
  }),
  team: z.object({
    name: text(120),
    designation: optionalText(160),
    department: optionalText(120),
    description: optionalText(3000),
    image,
    order: orderNum,
    published,
  }),
  sponsors: z.object({
    name: text(160),
    category: optionalText(80),
    logo: image,
    url: optionalText(500),
    order: orderNum,
    published,
  }),
  gallery: z.object({
    title: optionalText(160),
    caption: optionalText(500),
    category: optionalText(80),
    image,
    order: orderNum,
    published,
  }),
  tickets: z.object({
    name: text(120),
    price: z.coerce.number().min(0).max(1000000),
    description: optionalText(1000),
    quantity: z.coerce.number().int().min(0).max(1000000).optional().default(0),
    salesStart: optionalText(40),
    salesEnd: optionalText(40),
    badge: optionalText(80),
    enabled: z.boolean().optional().default(true),
    soldOut: z.boolean().optional().default(false),
    order: orderNum,
  }),
  registrations: z.object({
    fullName: text(120).optional(),
    email: z.string().email().optional(),
    phone: text(40).optional(),
    paymentStatus: z.enum(['pending', 'awaiting_payment', 'paid', 'refunded', 'cancelled']).optional(),
    notes: optionalText(2000),
  }),
  payments: z.object({ status: optionalText(40) }),
  adminUsers: z.object({
    email: z.string().email().max(200),
    name: text(120),
    password: z.string().min(10, 'Password must be at least 10 characters.').max(200).optional(),
    role: z.enum(['owner', 'admin', 'editor']).optional().default('editor'),
    active: z.boolean().optional().default(true),
  }),
}

function normalizedResource(name) {
  return RESOURCES.includes(name) ? name : null
}

function withOrder(resource, values) {
  return { ...values, order: values.order ?? nextOrder(resource) }
}

const ownerOnly = (req, res, next) =>
  req.params.resource === 'adminUsers' ? requireRole('owner')(req, res, next) : next()

/* ─────────────────────────── Public API ─────────────────────────── */

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'tedxdbsgu-api' }))

app.get('/api/content', (_req, res) => {
  res.json(publicContent())
})

const registrationSchema = z.object({
  fullName: text(120),
  email: z.string().email().max(200),
  phone: text(40),
  organization: optionalText(160),
  ticketId: text(80),
})

app.post('/api/registrations', (req, res) => {
  const parsed = registrationSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Please check the details you entered.', details: parsed.error.flatten() })

  const ticket = find('tickets', parsed.data.ticketId)
  if (!ticket || ticket.enabled === false) return res.status(400).json({ error: 'This ticket is not available.' })
  if (ticket.soldOut) return res.status(400).json({ error: 'This ticket is sold out.' })

  const now = new Date()
  if (ticket.salesStart && new Date(ticket.salesStart) > now) return res.status(400).json({ error: 'Ticket sales have not started yet.' })
  if (ticket.salesEnd && new Date(ticket.salesEnd) < now) return res.status(400).json({ error: 'Ticket sales have ended.' })

  const sold = getCollection('registrations').filter(
    (r) => r.ticketId === ticket.id && ['paid', 'awaiting_payment'].includes(r.paymentStatus)
  ).length
  if (Number(ticket.quantity) > 0 && sold >= Number(ticket.quantity)) {
    update('tickets', ticket.id, { soldOut: true })
    return res.status(400).json({ error: 'This ticket is sold out.' })
  }

  const duplicate = getCollection('registrations').find((r) => r.email.toLowerCase() === parsed.data.email.toLowerCase() && r.ticketId === ticket.id)
  if (duplicate) return res.status(409).json({ error: 'A registration already exists for this email and ticket.', reference: duplicate.reference })

  // Price is always calculated on the server from the stored ticket record.
  const registration = create('registrations', {
    ...parsed.data,
    ticketName: ticket.name,
    pricePaid: Number(ticket.price),
    currency: 'INR',
    paymentStatus: 'awaiting_payment',
    paymentProvider: null,
    reference: `TEDXDBSGU-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
  })
  res.status(201).json({
    id: registration.id,
    reference: registration.reference,
    fullName: registration.fullName,
    email: registration.email,
    ticketName: registration.ticketName,
    pricePaid: registration.pricePaid,
    currency: registration.currency,
    paymentStatus: registration.paymentStatus,
  })
})

app.get('/api/payments/config', (_req, res) => {
  const configured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  res.json({ provider: 'razorpay', enabled: configured, keyId: configured ? process.env.RAZORPAY_KEY_ID : null })
})

const paymentOrderSchema = z.object({ registrationId: text(80) })

app.post('/api/payments/create-order', async (req, res) => {
  const parsed = paymentOrderSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid registration.' })
  const registration = find('registrations', parsed.data.registrationId)
  if (!registration) return res.status(404).json({ error: 'Registration not found.' })
  if (registration.paymentStatus === 'paid') return res.status(400).json({ error: 'This registration is already paid.' })

  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    return res.status(503).json({ error: 'Online payments are not configured yet. Your registration is saved and marked as awaiting payment.' })
  }

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(Number(registration.pricePaid) * 100),
        currency: 'INR',
        receipt: registration.reference,
        notes: { registrationId: registration.id, ticketName: registration.ticketName },
      }),
    })
    const order = await response.json()
    if (!response.ok) throw new Error(order?.error?.description || 'Could not create payment order.')

    create('payments', {
      registrationId: registration.id,
      reference: registration.reference,
      provider: 'razorpay',
      orderId: order.id,
      amount: Number(registration.pricePaid),
      currency: 'INR',
      status: 'created',
    })
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Payment provider is unavailable.' })
  }
})

const paymentVerifySchema = z.object({
  registrationId: text(80),
  razorpay_order_id: text(200),
  razorpay_payment_id: text(200),
  razorpay_signature: text(300),
})

app.post('/api/payments/verify', (req, res) => {
  const parsed = paymentVerifySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payment response.' })
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) return res.status(503).json({ error: 'Online payments are not configured.' })

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = parsed.data
  const expected = crypto.createHmac('sha256', secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex')
  const valid = expected.length === razorpay_signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
  if (!valid) return res.status(400).json({ error: 'Payment signature verification failed.' })

  const registration = find('registrations', registrationId)
  const payment = getCollection('payments').find((p) => p.orderId === razorpay_order_id)
  if (!registration || !payment || payment.registrationId !== registrationId) {
    return res.status(400).json({ error: 'Payment does not match this registration.' })
  }
  if (registration.paymentStatus === 'paid') {
    return res.json({ ok: true, reference: registration.reference, alreadyVerified: true })
  }

  update('payments', payment.id, { status: 'captured', paymentId: razorpay_payment_id, verifiedAt: new Date().toISOString() })
  update('registrations', registrationId, { paymentStatus: 'paid', paymentProvider: 'razorpay', paymentId: razorpay_payment_id })
  res.json({ ok: true, reference: registration.reference, paymentStatus: 'paid' })
})

/* ─────────────────────────── Admin auth ─────────────────────────── */

app.post('/api/admin/login', loginLimiter, (req, res) => {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and password.' })
  const admin = findAdminByEmail(parsed.data.email)
  if (!verifyAdmin(admin, parsed.data.password)) return res.status(401).json({ error: 'Invalid email or password.' })
  issueSession(res, admin)
  res.json({ admin: sanitizeAdmin(admin) })
})

app.post('/api/admin/logout', (_req, res) => {
  clearSession(res)
  res.json({ ok: true })
})

app.get('/api/admin/session', (req, res) => {
  const admin = readSession(req)
  res.json({ admin })
})

const forgotSchema = z.object({ email: z.string().email() })

app.post('/api/admin/password/forgot', loginLimiter, (req, res) => {
  const parsed = forgotSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email address.' })
  const admin = findAdminByEmail(parsed.data.email)
  if (!admin) return res.json({ ok: true, message: 'If the account exists, a reset link has been generated.' })
  const token = createResetToken(admin.id)
  if (process.env.NODE_ENV === 'production' && !process.env.SMTP_CONFIGURED) {
    console.warn('[password-reset] SMTP is not configured. Generate a reset link from the server console instead.')
    return res.status(501).json({ error: 'Password reset email delivery is not configured on this deployment.' })
  }
  return res.json({
    ok: true,
    devToken: token,
    message: 'Development mode: use the token below to reset the password. Email delivery must be configured for production.',
  })
})

const resetSchema = z.object({ token: text(500), password: z.string().min(10).max(200) })

app.post('/api/admin/password/reset', (req, res) => {
  const parsed = resetSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Password must be at least 10 characters.' })
  const id = verifyResetToken(parsed.data.token)
  const admin = id && findAdminById(id)
  if (!admin) return res.status(400).json({ error: 'This reset link is invalid or has expired.' })
  update('adminUsers', admin.id, { passwordHash: hashPassword(parsed.data.password) })
  clearSession(res)
  res.json({ ok: true, message: 'Password updated. Please sign in again.' })
})

/* ─────────────────────────── Admin API ─────────────────────────── */

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/avif']
    cb(null, allowed.includes(file.mimetype))
  },
})

app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Unsupported image type or file too large (max 5 MB).' })
  const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/svg+xml': '.svg', 'image/avif': '.avif' }[req.file.mimetype]
  const filename = `${crypto.randomBytes(12).toString('hex')}${ext}`
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), req.file.buffer)
  res.status(201).json({ url: `/uploads/${filename}` })
})

app.get('/api/admin/settings', requireAdmin, (_req, res) => res.json(getSettings()))

const settingsSchema = z.object({
  siteTitle: text(120).optional(),
  logoText: text(120).optional(),
  favicon: text(300).optional(),
  contactEmail: z.string().email().max(200).optional(),
  registrationLink: text(300).optional(),
  footerText: text(1000).optional(),
  social: socialSchema.optional(),
  seo: z.object({ title: text(200).optional(), description: text(400).optional() }).optional(),
  hero: z.object({
    eyebrow: text(200).optional(),
    headingLineOne: text(60).optional(),
    headingLineTwo: text(60).optional(),
    headingLineThree: text(60).optional(),
    theme: text(300).optional(),
    description: text(2000).optional(),
    primaryCtaLabel: text(80).optional(),
    primaryCtaLink: text(300).optional(),
    secondaryCtaLabel: text(80).optional(),
    secondaryCtaLink: text(300).optional(),
    image: text(500).optional(),
  }).optional(),
  about: z.object({
    heading: text(200).optional(),
    subtitle: text(500).optional(),
    body: text(6000).optional(),
    vision: text(3000).optional(),
    mission: text(3000).optional(),
    image: text(500).optional(),
  }).optional(),
  event: z.object({
    theme: text(300).optional(),
    description: text(6000).optional(),
    date: text(200).optional(),
    time: text(200).optional(),
    venue: text(300).optional(),
    banner: text(500).optional(),
    highlights: text(4000).optional(),
    published: z.boolean().optional(),
  }).optional(),
  contact: z.object({
    heading: text(200).optional(),
    description: text(2000).optional(),
    address: text(400).optional(),
    phone: text(80).optional(),
  }).optional(),
})

function deepMerge(base, patch) {
  const result = { ...base }
  for (const [key, value] of Object.entries(patch || {})) {
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object') {
      result[key] = deepMerge(base[key], value)
    } else if (value !== undefined) {
      result[key] = value
    }
  }
  return result
}

app.put('/api/admin/settings', requireAdmin, requireRole('owner', 'admin', 'editor'), (req, res) => {
  const parsed = settingsSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid settings.', details: parsed.error.flatten() })
  res.json(updateSettings(deepMerge(getSettings(), parsed.data)))
})

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const registrations = getCollection('registrations')
  const tickets = getCollection('tickets')
  res.json({
    counts: {
      registrations: registrations.length,
      paid: registrations.filter((r) => r.paymentStatus === 'paid').length,
      awaitingPayment: registrations.filter((r) => r.paymentStatus === 'awaiting_payment').length,
      revenue: registrations.filter((r) => r.paymentStatus === 'paid').reduce((sum, r) => sum + Number(r.pricePaid || 0), 0),
      tickets: tickets.length,
      speakers: getCollection('speakers').length,
      gallery: getCollection('gallery').length,
      team: getCollection('team').length,
      sponsors: getCollection('sponsors').length,
      schedule: getCollection('schedule').length,
    },
    recentRegistrations: [...registrations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6)
      .map(({ id, fullName, ticketName, paymentStatus, createdAt }) => ({ id, fullName, ticketName, paymentStatus, createdAt })),
  })
})

app.get('/api/admin/registrations/export.csv', requireAdmin, (_req, res) => {
  const rows = getCollection('registrations')
  const headers = ['Reference', 'Name', 'Email', 'Phone', 'Organization', 'Ticket', 'Price', 'Status', 'Created']
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      [r.reference, r.fullName, r.email, r.phone, r.organization, r.ticketName, r.pricePaid, r.paymentStatus, r.createdAt]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ].join('\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="tedxdbsgu-registrations.csv"')
  res.send(csv)
})

app.get('/api/admin/:resource', requireAdmin, (req, res) => {
  const resource = normalizedResource(req.params.resource)
  if (!resource) return res.status(404).json({ error: 'Unknown resource.' })
  res.json(list(resource))
})

app.get('/api/admin/:resource/:id', requireAdmin, (req, res) => {
  const resource = normalizedResource(req.params.resource)
  if (!resource) return res.status(404).json({ error: 'Unknown resource.' })
  const row = find(resource, req.params.id)
  if (!row) return res.status(404).json({ error: 'Record not found.' })
  res.json(resource === 'adminUsers' ? sanitizeAdmin(row) : row)
})

app.post('/api/admin/:resource', requireAdmin, ownerOnly, (req, res) => {
  const resource = normalizedResource(req.params.resource)
  if (!resource) return res.status(404).json({ error: 'Unknown resource.' })
  if (resource === 'registrations' || resource === 'payments') return res.status(405).json({ error: 'These records are created by the public registration flow.' })

  const parsed = schemas[resource].safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Please check the fields and try again.', details: parsed.error.flatten() })
  const values = { ...parsed.data }
  if (resource === 'adminUsers') {
    if (!values.password) return res.status(400).json({ error: 'A password is required for a new administrator.' })
    if (findAdminByEmail(values.email)) return res.status(409).json({ error: 'This email is already in use.' })
    values.passwordHash = hashPassword(values.password)
    delete values.password
    values.active = values.active !== false
  }
  res.status(201).json(withOrder(resource, create(resource, values)))
})

app.put('/api/admin/:resource/:id', requireAdmin, ownerOnly, (req, res) => {
  const resource = normalizedResource(req.params.resource)
  if (!resource) return res.status(404).json({ error: 'Unknown resource.' })
  if (resource === 'payments') return res.status(405).json({ error: 'Payment records cannot be edited.' })

  const existing = find(resource, req.params.id)
  if (!existing) return res.status(404).json({ error: 'Record not found.' })
  const parsed = schemas[resource].partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Please check the fields and try again.', details: parsed.error.flatten() })
  const values = { ...parsed.data }
  if (resource === 'adminUsers') {
    if (values.password) {
      values.passwordHash = hashPassword(values.password)
      delete values.password
    }
    if (values.email && findAdminByEmail(values.email)?.id !== req.params.id) {
      return res.status(409).json({ error: 'This email is already in use.' })
    }
    if (req.admin.id === req.params.id && values.active === false) return res.status(400).json({ error: 'You cannot deactivate your own account.' })
  }
  const row = update(resource, req.params.id, values)
  res.json(resource === 'adminUsers' ? sanitizeAdmin(row) : row)
})

app.delete('/api/admin/:resource/:id', requireAdmin, ownerOnly, (req, res) => {
  const resource = normalizedResource(req.params.resource)
  if (!resource) return res.status(404).json({ error: 'Unknown resource.' })
  if (resource === 'payments' || resource === 'registrations') return res.status(405).json({ error: 'These records cannot be deleted from the dashboard.' })
  if (resource === 'adminUsers' && req.admin.id === req.params.id) return res.status(400).json({ error: 'You cannot delete your own account.' })
  if (!remove(resource, req.params.id)) return res.status(404).json({ error: 'Record not found.' })
  res.json({ ok: true })
})

app.use((error, _req, res, _next) => {
  console.error('[api]', error)
  if (error instanceof multer.MulterError) return res.status(400).json({ error: error.message })
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(process.cwd(), 'dist')
  if (fs.existsSync(dist)) {
    app.use(express.static(dist))
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
  }
}

app.listen(PORT, () => {
  console.log(`[api] TEDxDBSGU API listening on http://localhost:${PORT}`)
})
