import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { findAdminById, sanitizeAdmin } from './store.js'

const SECRET_FILE = path.join(process.cwd(), 'server', 'data', 'session-secret')

function getSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  fs.mkdirSync(path.dirname(SECRET_FILE), { recursive: true })
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, crypto.randomBytes(48).toString('hex'), { mode: 0o600 })
  }
  return fs.readFileSync(SECRET_FILE, 'utf8').trim()
}

const COOKIE = 'tedx_admin_session'
const isProd = process.env.NODE_ENV === 'production'
const SESSION_HOURS = 12

export function issueSession(res, admin) {
  const token = jwt.sign(
    { sub: admin.id, role: admin.role, email: admin.email },
    getSecret(),
    { expiresIn: `${SESSION_HOURS}h`, issuer: 'tedxdbsgu-admin' }
  )
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: SESSION_HOURS * 60 * 60 * 1000,
    path: '/',
  })
  return token
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { httpOnly: true, secure: isProd, sameSite: isProd ? 'strict' : 'lax', path: '/' })
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE]
  if (!token) return null
  try {
    const payload = jwt.verify(token, getSecret(), { issuer: 'tedxdbsgu-admin' })
    const admin = findAdminById(payload.sub)
    if (!admin || !admin.active || admin.role !== payload.role) return null
    return sanitizeAdmin(admin)
  } catch {
    return null
  }
}

export function requireAdmin(req, res, next) {
  const admin = readSession(req)
  if (!admin) return res.status(401).json({ error: 'Authentication required.' })
  req.admin = admin
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) return res.status(401).json({ error: 'Authentication required.' })
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ error: 'You do not have permission for this action.' })
    }
    next()
  }
}

export function createResetToken(adminId) {
  return jwt.sign({ sub: adminId, purpose: 'password-reset' }, getSecret(), {
    expiresIn: '30m',
    issuer: 'tedxdbsgu-admin',
  })
}

export function verifyResetToken(token) {
  try {
    const payload = jwt.verify(token, getSecret(), { issuer: 'tedxdbsgu-admin' })
    return payload.purpose === 'password-reset' ? payload.sub : null
  } catch {
    return null
  }
}
