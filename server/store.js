import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'

const DATA_DIR = path.join(process.cwd(), 'server', 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')
const CRED_FILE = path.join(DATA_DIR, 'INITIAL_ADMIN_CREDENTIALS.txt')

export const RESOURCES = [
  'speakers',
  'events',
  'schedule',
  'team',
  'sponsors',
  'gallery',
  'tickets',
  'registrations',
  'payments',
  'adminUsers',
]

const uid = (prefix = 'id') => `${prefix}_${crypto.randomBytes(9).toString('hex')}`

function defaults() {
  return {
    version: 1,
    settings: {
      siteTitle: 'TEDxDBSGU',
      logoText: 'TEDxDBSGU',
      favicon: '/favicon.svg',
      contactEmail: 'tedx@dbgu.edu.in',
      registrationLink: '#tickets',
      footerText: 'This independent TEDx event is operated under license from TED by DBS Global University.',
      social: {
        instagram: '',
        linkedin: '',
        youtube: '',
        x: '',
      },
      seo: {
        title: 'TEDxDBSGU — Ideas Worth Spreading',
        description: 'TEDx DBS Global University — an independently organized TED event.',
      },
      hero: {
        eyebrow: 'AN INDEPENDENTLY ORGANIZED TED EVENT',
        headingLineOne: 'IDEAS',
        headingLineTwo: 'WORTH',
        headingLineThree: 'SPREADING',
        theme: 'Official event theme — to be announced',
        description:
          'A curated stage for voices that challenge the ordinary. TEDxDBSGU brings DBS Global University a gathering of ideas, stories and perspectives that move people forward.',
        primaryCtaLabel: 'Register Now',
        primaryCtaLink: '#tickets',
        secondaryCtaLabel: 'Explore Event',
        secondaryCtaLink: '#event',
        image: '',
      },
      about: {
        heading: 'About TEDxDBSGU',
        subtitle: 'Ideas change the world. Then they change the people who carry them.',
        body: 'TEDx is an independently organized programme licensed by TED. TEDxDBSGU is a student-led initiative at DBS Global University created to give remarkable ideas a room, a microphone and an audience. Every detail of this edition — from speakers to the theme — will be announced through this website.',
        vision: 'To build a space where curiosity is celebrated and where one idea can become the beginning of something larger.',
        mission: 'To curate honest, unexpected and deeply human talks, and to make them accessible to our campus and beyond.',
        image: '',
      },
      event: {
        theme: 'Official event theme — to be announced',
        description:
          'An evening of carefully curated talks, performances and conversations. Event details are being finalised and will be published here as soon as they are confirmed.',
        date: 'Date to be announced',
        time: 'Time to be announced',
        venue: 'Venue to be announced',
        banner: '',
        highlights: '',
        published: true,
      },
      contact: {
        heading: 'Get in touch',
        description: 'Questions, collaborations or partnership enquiries — we would love to hear from you.',
        address: 'DBS Global University, Dehradun, Uttarakhand, India',
        phone: '',
      },
    },
    speakers: [],
    events: [],
    schedule: [],
    team: [],
    sponsors: [],
    gallery: [],
    tickets: [],
    registrations: [],
    payments: [],
    adminUsers: [],
  }
}

let db = null

function load() {
  if (db) return db
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (fs.existsSync(DB_FILE)) {
    try {
      // Strip a UTF-8 BOM if the file was written by a Windows editor/PowerShell.
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8').replace(/^\uFEFF/, ''))
    } catch (error) {
      console.error('[store] Could not parse db.json, starting with defaults:', error.message)
      db = defaults()
    }
  } else {
    db = defaults()
    persist()
  }
  return db
}

export function persist() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tmp = `${DB_FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8')
  fs.renameSync(tmp, DB_FILE)
}

export function getDb() {
  return load()
}

export function getCollection(name) {
  const data = load()
  if (!Array.isArray(data[name])) data[name] = []
  return data[name]
}

export function getSettings() {
  return load().settings
}

export function updateSettings(patch) {
  const data = load()
  data.settings = { ...data.settings, ...patch }
  persist()
  return data.settings
}

export function list(name, { publishedOnly = false } = {}) {
  const rows = getCollection(name)
  const filtered = publishedOnly && 'published' in (rows[0] || {}) ? rows.filter((r) => r.published) : rows
  return [...filtered].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export function find(name, id) {
  return getCollection(name).find((row) => row.id === id) || null
}

export function create(name, values) {
  const row = { id: uid(name.slice(0, 3)), createdAt: new Date().toISOString(), ...values }
  getCollection(name).push(row)
  persist()
  return row
}

export function update(name, id, values) {
  const rows = getCollection(name)
  const index = rows.findIndex((row) => row.id === id)
  if (index === -1) return null
  rows[index] = { ...rows[index], ...values, updatedAt: new Date().toISOString() }
  persist()
  return rows[index]
}

export function remove(name, id) {
  const rows = getCollection(name)
  const index = rows.findIndex((row) => row.id === id)
  if (index === -1) return false
  rows.splice(index, 1)
  persist()
  return true
}

export function nextOrder(name) {
  const rows = getCollection(name)
  return rows.length ? Math.max(...rows.map((r) => Number(r.order) || 0)) + 1 : 1
}

export function hashPassword(password) {
  return bcrypt.hashSync(password, 12)
}

export function findAdminByEmail(email) {
  return getCollection('adminUsers').find((a) => a.email.toLowerCase() === String(email).toLowerCase()) || null
}

export function findAdminById(id) {
  return getCollection('adminUsers').find((a) => a.id === id) || null
}

export function createAdmin({ email, password, name, role = 'admin' }) {
  const existing = findAdminByEmail(email)
  if (existing) throw new Error('An administrator with this email already exists.')
  return create('adminUsers', {
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    name: name || 'Administrator',
    role,
    active: true,
  })
}

export function verifyAdmin(admin, password) {
  return Boolean(admin && admin.active && bcrypt.compareSync(password, admin.passwordHash))
}

/**
 * On a fresh install there are no accounts. Generate a one-time random password,
 * print it in the server console and write it to a local (git-ignored) file.
 * No credential is ever hardcoded in source or shipped to the browser.
 */
export function bootstrapAdmin() {
  const data = load()
  if (data.adminUsers.length) return
  const email = process.env.ADMIN_EMAIL || 'admin@tedxdbsgu.local'
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url')
  createAdmin({ email, password, name: 'Primary Administrator', role: 'owner' })
  if (!process.env.ADMIN_PASSWORD) {
    const message = [
      '──────────────────────────────────────────────────────────',
      '  TEDxDBSGU admin account created',
      `  Email    : ${email}`,
      `  Password : ${password}`,
      '  Save this password. It is shown only on first startup.',
      '──────────────────────────────────────────────────────────',
    ].join('\n')
    console.log(message)
    fs.writeFileSync(CRED_FILE, `${email}\n${password}\n`, { mode: 0o600 })
  } else {
    console.log('[store] Admin account bootstrapped from ADMIN_EMAIL / ADMIN_PASSWORD.')
  }
}

export function publicContent() {
  const settings = getSettings()
  return {
    settings,
    speakers: list('speakers', { publishedOnly: true }).map(publicRow),
    events: list('events', { publishedOnly: true }).map(publicRow),
    schedule: list('schedule', { publishedOnly: true }).map(publicRow),
    team: list('team', { publishedOnly: true }).map(publicRow),
    sponsors: list('sponsors', { publishedOnly: true }).map(publicRow),
    gallery: list('gallery', { publishedOnly: true }).map(publicRow),
    tickets: list('tickets').filter((t) => t.enabled !== false).map(publicTicket),
  }
}

function publicRow(row) {
  const { published, createdAt, updatedAt, ...rest } = row
  return rest
}

function publicTicket(row) {
  const {
    id,
    name,
    price,
    description,
    quantity,
    soldOut,
    salesStart,
    salesEnd,
    order,
    badge,
  } = row
  return { id, name, price, description, quantity, soldOut: Boolean(soldOut), salesStart, salesEnd, order, badge }
}

export function sanitizeAdmin(admin) {
  return { id: admin.id, email: admin.email, name: admin.name, role: admin.role, active: admin.active }
}
