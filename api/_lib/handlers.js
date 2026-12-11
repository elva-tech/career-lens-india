import {
  buildClearSessionCookie,
  buildSessionCookie,
  checkRateLimit,
  clearFailedLogins,
  createSessionToken,
  extractSessionToken,
  getConfiguredAdminCredentials,
  hashPassword,
  isHttpsRequest,
  recordFailedLogin,
  saveAdminCredentials,
  verifyPassword,
  verifySessionToken,
} from './auth.js'
import {
  getAdminState,
  getPublicContent,
  getUploadedMedia,
  publishAllSections,
  publishSection,
  recordAuthActivity,
  removeCmsMedia,
  resetSectionToDefaults,
  saveDraftSection,
  unpublishSection,
  uploadCmsMedia,
} from './cmsService.js'
import { getClientIp, getQuery, parseImageUploadRequest, readJsonBody, requireAdmin, sendJson } from './http.js'

export async function handleAuthLogin(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const clientIp = getClientIp(req)
  const limit = checkRateLimit(clientIp)
  if (!limit.allowed) {
    sendJson(res, 429, {
      error: `Too many login attempts. Please try again in ${limit.retryAfterSeconds} seconds.`,
    })
    return
  }

  const creds = await getConfiguredAdminCredentials()
  if (!creds) {
    sendJson(res, 503, {
      error: 'Admin authentication is not configured on the server. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH (or run npm run admin:setup).',
    })
    return
  }

  let body
  try {
    body = await readJsonBody(req, 64 * 1024)
  } catch (err) {
    sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid request body' })
    return
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !password) {
    sendJson(res, 400, { error: 'Email and password are required.' })
    return
  }

  const emailMatches = email === creds.email
  const passwordMatches = verifyPassword(password, creds.passwordHash)

  if (!emailMatches || !passwordMatches) {
    recordFailedLogin(clientIp)
    sendJson(res, 401, { error: 'Invalid email or password.' })
    return
  }

  clearFailedLogins(clientIp)
  const token = await createSessionToken(creds.email)
  const cookie = buildSessionCookie(token, isHttpsRequest(req))

  await recordAuthActivity(creds.email, 'login', 'Signed in to Admin CMS')

  sendJson(
    res,
    200,
    {
      authenticated: true,
      user: { email: creds.email, role: 'admin' },
    },
    { 'Set-Cookie': cookie },
  )
}

export async function handleAuthLogout(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const token = extractSessionToken(req)
  const session = token ? await verifySessionToken(token) : null
  if (session) {
    await recordAuthActivity(session.email, 'logout', 'Signed out of Admin CMS')
  }

  const cookie = buildClearSessionCookie(isHttpsRequest(req))
  sendJson(res, 200, { authenticated: false }, { 'Set-Cookie': cookie })
}

function isLocalSetupAllowed(req) {
  if (process.env.VERCEL || process.env.NETLIFY || process.env.CONTEXT || process.env.NODE_ENV === 'production') {
    return false
  }
  const host = String(req.headers?.host || '').toLowerCase()
  return host.startsWith('localhost:') || host.startsWith('127.0.0.1:') || host === 'localhost' || host === '127.0.0.1'
}

export async function handleAuthSetup(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const existing = await getConfiguredAdminCredentials()
  if (existing) {
    sendJson(res, 403, { error: 'Admin account is already configured.' })
    return
  }

  if (!isLocalSetupAllowed(req)) {
    sendJson(res, 403, {
      error: 'Web setup is only available on localhost in development. Configure ADMIN_EMAIL and ADMIN_PASSWORD_HASH in environment variables.',
    })
    return
  }

  let body
  try {
    body = await readJsonBody(req, 64 * 1024)
  } catch (err) {
    sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid request body' })
    return
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !email.includes('@')) {
    sendJson(res, 400, { error: 'Please enter a valid admin email address.' })
    return
  }
  if (!password || password.length < 8) {
    sendJson(res, 400, { error: 'Password must be at least 8 characters long.' })
    return
  }

  const passwordHash = hashPassword(password)
  await saveAdminCredentials(email, passwordHash)

  const token = await createSessionToken(email)
  const cookie = buildSessionCookie(token, isHttpsRequest(req))
  await recordAuthActivity(email, 'login', 'Initialized local admin account and signed in')

  sendJson(
    res,
    200,
    {
      authenticated: true,
      configured: true,
      user: { email, role: 'admin' },
    },
    { 'Set-Cookie': cookie },
  )
}

export async function handleAuthMe(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const creds = await getConfiguredAdminCredentials()
  const token = extractSessionToken(req)
  const session = token ? await verifySessionToken(token) : null

  sendJson(
    res,
    200,
    {
      authenticated: Boolean(session),
      configured: Boolean(creds),
      canSelfSetup: !creds && isLocalSetupAllowed(req),
      user: session,
    },
    { 'Cache-Control': 'no-store' },
  )
}

export async function handleCmsPublic(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const query = getQuery(req)
  let useDraft = false
  if (query.preview === 'draft') {
    const token = extractSessionToken(req)
    const session = token ? await verifySessionToken(token) : null
    if (!session) {
      sendJson(res, 401, { error: 'Admin authentication required to preview drafts.' })
      return
    }
    useDraft = true
  }

  try {
    const payload = await getPublicContent(useDraft)
    sendJson(res, 200, payload, { 'Cache-Control': 'no-store' })
  } catch (err) {
    console.error('Public CMS fetch error:', err)
    sendJson(res, 500, { error: 'Failed to load website content.' })
  }
}

export async function handleCmsAdmin(req, res) {
  const session = await requireAdmin(req, res)
  if (!session) return

  if (req.method === 'GET') {
    try {
      const state = await getAdminState()
      sendJson(res, 200, state, { 'Cache-Control': 'no-store' })
    } catch (err) {
      console.error('Admin CMS GET error:', err)
      sendJson(res, 500, { error: 'Failed to load admin CMS data.' })
    }
    return
  }

  if (req.method === 'PUT') {
    let body
    try {
      body = await readJsonBody(req, 2 * 1024 * 1024)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid JSON payload' })
      return
    }

    try {
      const state = await saveDraftSection(body.section, body.data, session.email)
      sendJson(res, 200, state)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Failed to save draft' })
    }
    return
  }

  if (req.method === 'POST') {
    let body
    try {
      body = await readJsonBody(req, 256 * 1024)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid JSON payload' })
      return
    }

    try {
      let state
      if (body.action === 'publish') {
        state = await publishSection(body.section, session.email)
      } else if (body.action === 'unpublish') {
        state = await unpublishSection(body.section, session.email)
      } else if (body.action === 'publishAll') {
        state = await publishAllSections(session.email)
      } else if (body.action === 'resetSection') {
        state = await resetSectionToDefaults(body.section, session.email)
      } else {
        sendJson(res, 400, { error: 'Unsupported action.' })
        return
      }
      sendJson(res, 200, state)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Action failed' })
    }
    return
  }

  sendJson(res, 405, { error: 'Method not allowed' })
}

export async function handleCmsActivity(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }
  const session = await requireAdmin(req, res)
  if (!session) return

  const state = await getAdminState()
  sendJson(res, 200, { activity: state.activity }, { 'Cache-Control': 'no-store' })
}

export async function handleCmsUpload(req, res) {
  const session = await requireAdmin(req, res)
  if (!session) return

  if (req.method === 'POST') {
    try {
      const parsed = await parseImageUploadRequest(req)
      const uploaded = await uploadCmsMedia({
        ...parsed,
        actorEmail: session.email,
      })
      sendJson(res, 200, uploaded)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Upload failed' })
    }
    return
  }

  if (req.method === 'DELETE') {
    try {
      const body = await readJsonBody(req, 32 * 1024)
      const result = await removeCmsMedia(String(body.url || ''), session.email)
      sendJson(res, 200, result)
    } catch (err) {
      sendJson(res, 400, { error: err instanceof Error ? err.message : 'Delete failed' })
    }
    return
  }

  sendJson(res, 405, { error: 'Method not allowed' })
}

export async function handleCmsMedia(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' })
    return
  }

  const query = getQuery(req)
  const file = typeof query.file === 'string' ? query.file : ''
  const found = getUploadedMedia(file)
  if (!found) {
    res.statusCode = 404
    res.end('Not found')
    return
  }

  res.statusCode = 200
  res.setHeader('Content-Type', found.mimeType)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(found.buffer)
}
