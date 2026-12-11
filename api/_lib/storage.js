import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const DATA_DIR = path.resolve('data')
const UPLOADS_DIR = path.resolve('data', 'uploads')
const TMP_UPLOADS_DIR = path.resolve('/tmp', 'careerlens-uploads')

const memoryStore = new Map()

function getUpstashConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  return { url: url.replace(/\/$/, ''), token }
}

async function upstashGet(key) {
  const cfg = getUpstashConfig()
  if (!cfg) return undefined
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
  })
  if (!res.ok) throw new Error(`Upstash GET failed (${res.status})`)
  const data = await res.json()
  if (data.result == null) return null
  return typeof data.result === 'string' ? JSON.parse(data.result) : data.result
}

async function upstashSet(key, value) {
  const cfg = getUpstashConfig()
  if (!cfg) return false
  const serialized = JSON.stringify(value)
  const res = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: serialized,
  })
  if (!res.ok) throw new Error(`Upstash SET failed (${res.status})`)
  return true
}

function filePathForKey(key) {
  const safeName = key.replace(/[^a-zA-Z0-9_-]/g, '_')
  return path.join(DATA_DIR, `${safeName}.json`)
}

export async function readStoreJson(key) {
  const cfg = getUpstashConfig()
  if (cfg) {
    try {
      const val = await upstashGet(`careerlens:${key}`)
      if (val !== undefined) return val
    } catch (err) {
      console.error('Upstash read error:', err)
    }
  }

  const filePath = filePathForKey(key)
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8')
      return JSON.parse(raw)
    }
  } catch (err) {
    console.error('File store read error:', err)
  }

  return memoryStore.get(key) ?? null
}

export async function writeStoreJson(key, value) {
  memoryStore.set(key, value)

  const cfg = getUpstashConfig()
  if (cfg) {
    try {
      await upstashSet(`careerlens:${key}`, value)
      return
    } catch (err) {
      console.error('Upstash write error:', err)
    }
  }

  const filePath = filePathForKey(key)
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8')
  } catch (err) {
    console.error('File store write error (falling back to memory):', err)
  }
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': { ext: 'jpg', mime: 'image/jpeg' },
  'image/jpg': { ext: 'jpg', mime: 'image/jpeg' },
  'image/png': { ext: 'png', mime: 'image/png' },
  'image/webp': { ext: 'webp', mime: 'image/webp' },
}

export function detectImageTypeFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' }
  }

  // WebP: RIFF .... WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' }
  }

  return null
}

function getWritableUploadDir() {
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true })
    fs.accessSync(UPLOADS_DIR, fs.constants.W_OK)
    return UPLOADS_DIR
  } catch {
    fs.mkdirSync(TMP_UPLOADS_DIR, { recursive: true })
    return TMP_UPLOADS_DIR
  }
}

export async function saveUploadedImage({ buffer, mimeType, originalName }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Empty file upload.')
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds maximum allowed size of 5 MB.')
  }

  const normalizedMime = String(mimeType || '').toLowerCase().trim()
  const declared = ALLOWED_IMAGE_TYPES[normalizedMime]
  const detected = detectImageTypeFromBuffer(buffer)

  if (!detected) {
    throw new Error('Invalid image file. Only JPG, JPEG, PNG, and WebP images are supported.')
  }
  if (declared && declared.mime !== detected.mime) {
    throw new Error('File content does not match the declared image type.')
  }

  const baseName = String(originalName || 'upload')
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32) || 'image'

  const fileName = `${baseName}-${crypto.randomUUID()}.${detected.ext}`

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN
  if (blobToken) {
    const res = await fetch(`https://blob.vercel-storage.com/careerlens/${fileName}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${blobToken}`,
        'content-type': detected.mime,
        'x-api-version': '7',
      },
      body: buffer,
    })
    if (!res.ok) {
      throw new Error(`Cloud media upload failed (${res.status})`)
    }
    const blob = await res.json()
    return {
      url: blob.url,
      fileName,
      mimeType: detected.mime,
      size: buffer.length,
    }
  }

  const dir = getWritableUploadDir()
  const targetPath = path.join(dir, fileName)
  fs.writeFileSync(targetPath, buffer)

  return {
    url: `/api/cms/media?file=${encodeURIComponent(fileName)}`,
    fileName,
    mimeType: detected.mime,
    size: buffer.length,
  }
}

const SAFE_MEDIA_FILE_RE = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/

export function readUploadedMediaFile(fileName) {
  if (typeof fileName !== 'string' || !SAFE_MEDIA_FILE_RE.test(fileName)) {
    return null
  }

  for (const dir of [UPLOADS_DIR, TMP_UPLOADS_DIR]) {
    const candidate = path.join(dir, fileName)
    if (fs.existsSync(candidate)) {
      const ext = path.extname(fileName).slice(1).toLowerCase()
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
      return {
        buffer: fs.readFileSync(candidate),
        mimeType: mime,
      }
    }
  }
  return null
}

export async function deleteUploadedMediaUrl(url) {
  if (typeof url !== 'string' || !url) return false

  if (url.startsWith('https://') && url.includes('blob.vercel-storage.com') && process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await fetch('https://blob.vercel-storage.com/delete', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          'content-type': 'application/json',
          'x-api-version': '7',
        },
        body: JSON.stringify({ urls: [url] }),
      })
      return true
    } catch (err) {
      console.error('Blob delete error:', err)
      return false
    }
  }

  if (url.startsWith('/api/cms/media?file=')) {
    const fileParam = decodeURIComponent(url.slice('/api/cms/media?file='.length).split('&')[0])
    if (!SAFE_MEDIA_FILE_RE.test(fileParam)) return false
    let deleted = false
    for (const dir of [UPLOADS_DIR, TMP_UPLOADS_DIR]) {
      const candidate = path.join(dir, fileParam)
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate)
        deleted = true
      }
    }
    return deleted
  }

  return false
}
