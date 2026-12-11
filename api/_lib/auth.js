import crypto from 'node:crypto'
import { readStoreJson, writeStoreJson } from './storage.js'

const AUTH_STORE_KEY = 'cms-auth'
const SESSION_COOKIE_NAME = 'cl_admin_session'
const SESSION_TTL_SECONDS = 12 * 60 * 60 // 12 hours
const MAX_LOGIN_ATTEMPTS = 10
const LOGIN_WINDOW_MS = 15 * 60 * 1000

const loginAttempts = new Map()
let cachedEphemeralSecret = null

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${derived}`
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false
  const parts = storedHash.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const [, salt, hexKey] = parts
  if (!salt || !hexKey) return false
  try {
    const derived = crypto.scryptSync(password, salt, 64)
    const expected = Buffer.from(hexKey, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

async function getAuthStore() {
  const existing = await readStoreJson(AUTH_STORE_KEY)
  return existing && typeof existing === 'object' ? existing : {}
}

async function getSessionSecret() {
  const envSecret = process.env.ADMIN_SESSION_SECRET || process.env.CMS_SESSION_SECRET
  if (envSecret && envSecret.length >= 16) {
    return envSecret
  }

  const store = await getAuthStore()
  if (typeof store.sessionSecret === 'string' && store.sessionSecret.length >= 32) {
    return store.sessionSecret
  }

  if (!cachedEphemeralSecret) {
    cachedEphemeralSecret = crypto.randomBytes(32).toString('hex')
  }

  try {
    await writeStoreJson(AUTH_STORE_KEY, {
      ...store,
      sessionSecret: cachedEphemeralSecret,
    })
  } catch {
    // Ignore write failure on read-only environments
  }

  return cachedEphemeralSecret
}

export async function getConfiguredAdminCredentials() {
  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const envHash = (process.env.ADMIN_PASSWORD_HASH || '').trim()
  const envPlain = process.env.ADMIN_PASSWORD || ''

  if (envEmail && envHash) {
    return { email: envEmail, passwordHash: envHash, source: 'env' }
  }
  if (envEmail && envPlain) {
    return { email: envEmail, passwordHash: hashPassword(envPlain), source: 'env' }
  }

  const store = await getAuthStore()
  if (store.admin && typeof store.admin.email === 'string' && typeof store.admin.passwordHash === 'string') {
    return {
      email: store.admin.email.trim().toLowerCase(),
      passwordHash: store.admin.passwordHash,
      source: 'store',
    }
  }

  return null
}

export async function saveAdminCredentials(email, passwordHash) {
  const store = await getAuthStore()
  await writeStoreJson(AUTH_STORE_KEY, {
    ...store,
    admin: {
      email: email.trim().toLowerCase(),
      passwordHash,
      updatedAt: new Date().toISOString(),
    },
  })
}

export function checkRateLimit(clientKey) {
  const now = Date.now()
  const entry = loginAttempts.get(clientKey)
  if (!entry || now - entry.firstAttemptAt > LOGIN_WINDOW_MS) {
    return { allowed: true }
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((LOGIN_WINDOW_MS - (now - entry.firstAttemptAt)) / 1000),
    }
  }
  return { allowed: true }
}

export function recordFailedLogin(clientKey) {
  const now = Date.now()
  const entry = loginAttempts.get(clientKey)
  if (!entry || now - entry.firstAttemptAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(clientKey, { count: 1, firstAttemptAt: now })
  } else {
    entry.count += 1
  }
}

export function clearFailedLogins(clientKey) {
  loginAttempts.delete(clientKey)
}

function base64UrlEncode(strOrBuf) {
  return Buffer.from(strOrBuf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  return Buffer.from(padded, 'base64').toString('utf-8')
}

export async function createSessionToken(email) {
  const secret = await getSessionSecret()
  const nowSec = Math.floor(Date.now() / 1000)
  const payload = {
    sub: email,
    email,
    role: 'admin',
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  }
  const encodedPayload = base64UrlEncode(JSON.stringify(payload))
  const sig = crypto.createHmac('sha256', secret).update(encodedPayload).digest()
  const encodedSig = base64UrlEncode(sig)
  return `${encodedPayload}.${encodedSig}`
}

export async function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null
  const [encodedPayload, encodedSig] = token.split('.')
  if (!encodedPayload || !encodedSig) return null

  try {
    const secret = await getSessionSecret()
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', secret).update(encodedPayload).digest(),
    )
    const a = Buffer.from(encodedSig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

    const payload = JSON.parse(base64UrlDecode(encodedPayload))
    const nowSec = Math.floor(Date.now() / 1000)
    if (!payload || typeof payload.exp !== 'number' || payload.exp < nowSec) return null
    if (payload.role !== 'admin' || typeof payload.email !== 'string') return null
    return { email: payload.email, role: 'admin' }
  } catch {
    return null
  }
}

export function parseCookies(cookieHeader) {
  const cookies = {}
  if (typeof cookieHeader !== 'string') return cookies
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=')
    if (idx <= 0) continue
    const key = pair.slice(0, idx).trim()
    const val = pair.slice(idx + 1).trim()
    try {
      cookies[key] = decodeURIComponent(val)
    } catch {
      cookies[key] = val
    }
  }
  return cookies
}

export function extractSessionToken(req) {
  const cookies = parseCookies(req.headers?.cookie)
  if (cookies[SESSION_COOKIE_NAME]) return cookies[SESSION_COOKIE_NAME]
  const authHeader = req.headers?.authorization
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim()
  }
  return null
}

export function isHttpsRequest(req) {
  const proto = req.headers?.['x-forwarded-proto']
  if (typeof proto === 'string') return proto.includes('https')
  return Boolean(req.socket?.encrypted)
}

export function buildSessionCookie(token, isSecure) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (isSecure) parts.push('Secure')
  return parts.join('; ')
}

export function buildClearSessionCookie(isSecure) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ]
  if (isSecure) parts.push('Secure')
  return parts.join('; ')
}
