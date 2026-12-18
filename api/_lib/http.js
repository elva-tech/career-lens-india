import { extractSessionToken, verifySessionToken } from './auth.js'

export function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v)
  }
  res.end(JSON.stringify(data))
}

export function getQuery(req) {
  if (req.query && typeof req.query === 'object') {
    return req.query
  }
  const urlStr = req.url || '/'
  const idx = urlStr.indexOf('?')
  if (idx === -1) return {}
  const params = new URLSearchParams(urlStr.slice(idx + 1))
  const out = {}
  for (const [k, v] of params.entries()) {
    out[k] = v
  }
  return out
}

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

export async function readBodyBuffer(req, maxBytes = 8 * 1024 * 1024) {
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > maxBytes) throw new Error('Payload too large')
    return req.body
  }
  if (typeof req.body === 'string') {
    const buf = Buffer.from(req.body, 'utf-8')
    if (buf.length > maxBytes) throw new Error('Payload too large')
    return buf
  }

  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

export async function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body
  }
  const buf = await readBodyBuffer(req, maxBytes)
  if (!buf.length) return {}
  try {
    return JSON.parse(buf.toString('utf-8'))
  } catch {
    throw new Error('Invalid JSON body')
  }
}

export async function parseImageUploadRequest(req, maxBytes = 7 * 1024 * 1024) {
  const contentType = String(req.headers?.['content-type'] || '')

  if (contentType.includes('application/json')) {
    const body = await readJsonBody(req, maxBytes)
    const rawBase64 = String(body.dataBase64 || '')
    const cleaned = rawBase64.includes(',') ? rawBase64.split(',').pop() : rawBase64
    if (!cleaned) throw new Error('Missing image data')
    return {
      buffer: Buffer.from(cleaned, 'base64'),
      mimeType: String(body.mimeType || ''),
      originalName: String(body.fileName || 'upload'),
    }
  }

  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i)
  if (!boundaryMatch) {
    throw new Error('Unsupported upload Content-Type. Use multipart/form-data or JSON.')
  }
  const boundary = boundaryMatch[1] || boundaryMatch[2]
  const bodyBuf = await readBodyBuffer(req, maxBytes)
  const delimiter = Buffer.from(`--${boundary}`)

  let start = bodyBuf.indexOf(delimiter)
  while (start !== -1) {
    const partStart = start + delimiter.length
    if (bodyBuf.subarray(partStart, partStart + 2).toString('ascii') === '--') break
    const nextStart = bodyBuf.indexOf(delimiter, partStart)
    if (nextStart === -1) break

    // Skip leading CRLF
    const headerStart =
      bodyBuf[partStart] === 0x0d && bodyBuf[partStart + 1] === 0x0a ? partStart + 2 : partStart
    const headerEnd = bodyBuf.indexOf(Buffer.from('\r\n\r\n'), headerStart)
    if (headerEnd !== -1) {
      const headersText = bodyBuf.subarray(headerStart, headerEnd).toString('utf-8')
      const filenameMatch = headersText.match(/filename="([^"]*)"/i)
      if (filenameMatch) {
        const mimeMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i)
        let dataEnd = nextStart
        if (bodyBuf[dataEnd - 2] === 0x0d && bodyBuf[dataEnd - 1] === 0x0a) {
          dataEnd -= 2
        }
        const fileBuffer = bodyBuf.subarray(headerEnd + 4, dataEnd)
        return {
          buffer: fileBuffer,
          mimeType: mimeMatch ? mimeMatch[1].trim() : '',
          originalName: filenameMatch[1] || 'upload',
        }
      }
    }
    start = nextStart
  }

  throw new Error('No file field found in multipart upload.')
}

export async function requireAdmin(req, res) {
  const token = extractSessionToken(req)
  if (!token) {
    sendJson(res, 401, { error: 'Authentication required.' })
    return null
  }
  const session = await verifySessionToken(token)
  if (!session) {
    sendJson(res, 401, { error: 'Session expired or invalid. Please log in again.' })
    return null
  }
  return session
}
