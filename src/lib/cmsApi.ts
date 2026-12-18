import type { AdminCmsState, AuthStatusResponse, CmsDocument, CmsSectionKey } from '../types/cms'

export interface PublicCmsResponse {
  content: CmsDocument
  preview?: boolean
  updatedAt: string
}

export interface UploadedImageResult {
  url: string
  fileName: string
  mimeType: string
  size: number
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string }
    if (body?.error) return body.error
  } catch {
    // ignore JSON parse error
  }
  return `Request failed (${res.status})`
}

export async function fetchPublicCms(previewDraft = false): Promise<PublicCmsResponse> {
  const url = previewDraft ? '/api/cms/public?preview=draft' : '/api/cms/public'
  const res = await fetch(url, { credentials: 'include' })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as PublicCmsResponse
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth/me', { credentials: 'include' })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AuthStatusResponse
}

export async function loginAdmin(email: string, password: string): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AuthStatusResponse
}

export async function setupInitialAdmin(email: string, password: string): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AuthStatusResponse
}

export async function logoutAdmin(): Promise<void> {
  const res = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  })
  if (!res.ok) throw new Error(await parseError(res))
}

export async function fetchAdminCmsState(): Promise<AdminCmsState> {
  const res = await fetch('/api/cms/admin', { credentials: 'include' })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AdminCmsState
}

export async function saveAdminSectionDraft<K extends CmsSectionKey>(
  section: K,
  data: CmsDocument[K],
): Promise<AdminCmsState> {
  const res = await fetch('/api/cms/admin', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ section, data }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AdminCmsState
}

export async function runAdminCmsAction(
  action: 'publish' | 'unpublish' | 'publishAll' | 'resetSection',
  section?: CmsSectionKey,
): Promise<AdminCmsState> {
  const res = await fetch('/api/cms/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ action, section }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as AdminCmsState
}

export async function uploadAdminImage(file: File): Promise<UploadedImageResult> {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type.toLowerCase())) {
    throw new Error('Only JPG, JPEG, PNG, and WebP images are supported.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.')
  }

  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch('/api/cms/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
  if (!res.ok) throw new Error(await parseError(res))
  return (await res.json()) as UploadedImageResult
}

export async function deleteAdminImage(url: string): Promise<void> {
  const res = await fetch('/api/cms/upload', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ url }),
  })
  if (!res.ok) throw new Error(await parseError(res))
}
