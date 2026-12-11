import visitsHandler from '../../api/visits.js'
import {
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthSetup,
  handleCmsActivity,
  handleCmsAdmin,
  handleCmsMedia,
  handleCmsPublic,
  handleCmsUpload,
} from '../../api/_lib/handlers.js'

const ROUTES = {
  '/api/visits': visitsHandler,
  '/api/auth/login': handleAuthLogin,
  '/api/auth/logout': handleAuthLogout,
  '/api/auth/me': handleAuthMe,
  '/api/auth/setup': handleAuthSetup,
  '/api/cms/public': handleCmsPublic,
  '/api/cms/admin': handleCmsAdmin,
  '/api/cms/activity': handleCmsActivity,
  '/api/cms/upload': handleCmsUpload,
  '/api/cms/media': handleCmsMedia,
}

function normalizePath(rawPath) {
  if (!rawPath) return '/'
  if (rawPath.startsWith('/.netlify/functions/api')) {
    const rest = rawPath.slice('/.netlify/functions/api'.length)
    return `/api${rest.startsWith('/') ? rest : `/${rest}`}`
  }
  return rawPath
}

export async function handler(event) {
  const apiPath = normalizePath(event.path)
  const routeHandler = ROUTES[apiPath]

  if (!routeHandler) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'API route not found' }),
    }
  }

  const rawBody = event.body
    ? event.isBase64Encoded
      ? Buffer.from(event.body, 'base64')
      : Buffer.from(event.body, 'utf-8')
    : Buffer.alloc(0)

  const normalizedHeaders = {}
  for (const [k, v] of Object.entries(event.headers || {})) {
    if (v !== undefined) normalizedHeaders[k.toLowerCase()] = v
  }
  if (!normalizedHeaders['x-forwarded-proto']) {
    normalizedHeaders['x-forwarded-proto'] = 'https'
  }

  const req = {
    method: event.httpMethod,
    url: event.rawQuery ? `${apiPath}?${event.rawQuery}` : apiPath,
    query: event.queryStringParameters || {},
    headers: normalizedHeaders,
    body: rawBody,
    socket: { encrypted: true },
  }

  let statusCode = 200
  const headers = {}
  const multiValueHeaders = {}
  const chunks = []

  await new Promise((resolve) => {
    const res = {
      set statusCode(code) {
        statusCode = code
      },
      get statusCode() {
        return statusCode
      },
      status(code) {
        statusCode = code
        return res
      },
      setHeader(name, value) {
        const lower = name.toLowerCase()
        if (lower === 'set-cookie') {
          multiValueHeaders['Set-Cookie'] = Array.isArray(value) ? value : [String(value)]
        } else {
          headers[name] = String(value)
        }
      },
      json(payload) {
        headers['Content-Type'] = 'application/json; charset=utf-8'
        chunks.push(Buffer.from(JSON.stringify(payload), 'utf-8'))
        resolve()
      },
      end(chunk) {
        if (chunk !== undefined && chunk !== null) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf-8'))
        }
        resolve()
      },
    }

    Promise.resolve(routeHandler(req, res)).catch((err) => {
      console.error('Netlify API error:', err)
      statusCode = 500
      headers['Content-Type'] = 'application/json'
      chunks.push(Buffer.from(JSON.stringify({ error: 'Internal server error' }), 'utf-8'))
      resolve()
    })
  })

  const outBuf = Buffer.concat(chunks)
  const contentType = String(headers['Content-Type'] || headers['content-type'] || '')
  const isBinary = contentType.startsWith('image/')

  return {
    statusCode,
    headers,
    ...(Object.keys(multiValueHeaders).length ? { multiValueHeaders } : {}),
    body: isBinary ? outBuf.toString('base64') : outBuf.toString('utf-8'),
    isBase64Encoded: isBinary,
  }
}
