import crypto from 'node:crypto'
import { createDefaultCmsDocument, createDefaultSectionMeta, SECTION_KEYS } from './defaults.js'
import { sanitizeSectionData, cleanText } from './sanitize.js'
import { readStoreJson, writeStoreJson, saveUploadedImage, deleteUploadedMediaUrl, readUploadedMediaFile } from './storage.js'

const CMS_STATE_KEY = 'cms-state'
const MAX_ACTIVITY_ENTRIES = 120

function mergeWithDefaults(existingDoc, defaults) {
  const merged = {}
  for (const key of SECTION_KEYS) {
    merged[key] = existingDoc && existingDoc[key]
      ? sanitizeSectionData(key, existingDoc[key], defaults[key])
      : defaults[key]
  }
  return merged
}

export async function loadCmsState() {
  const defaults = createDefaultCmsDocument()
  const defaultMeta = createDefaultSectionMeta()
  const raw = await readStoreJson(CMS_STATE_KEY)

  if (!raw || typeof raw !== 'object') {
    const now = new Date().toISOString()
    const initial = {
      draft: defaults,
      published: createDefaultCmsDocument(),
      sectionMeta: defaultMeta,
      activity: [],
      updatedAt: now,
    }
    await writeStoreJson(CMS_STATE_KEY, initial)
    return initial
  }

  const draft = mergeWithDefaults(raw.draft, defaults)
  const published = mergeWithDefaults(raw.published, createDefaultCmsDocument())
  const sectionMeta = {}
  for (const key of SECTION_KEYS) {
    const m = raw.sectionMeta?.[key]
    sectionMeta[key] = {
      published: m?.published !== false,
      hasUnpublishedChanges: Boolean(m?.hasUnpublishedChanges),
      lastSavedAt: typeof m?.lastSavedAt === 'string' ? m.lastSavedAt : null,
      lastPublishedAt: typeof m?.lastPublishedAt === 'string' ? m.lastPublishedAt : null,
    }
  }

  return {
    draft,
    published,
    sectionMeta,
    activity: Array.isArray(raw.activity) ? raw.activity.slice(0, MAX_ACTIVITY_ENTRIES) : [],
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  }
}

export function appendActivity(state, entry) {
  const item = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    actorEmail: cleanText(entry.actorEmail, 120, 'admin'),
    action: entry.action,
    section: entry.section,
    summary: cleanText(entry.summary, 280),
  }
  state.activity = [item, ...(state.activity || [])].slice(0, MAX_ACTIVITY_ENTRIES)
  return item
}

export async function recordAuthActivity(actorEmail, action, summary) {
  const state = await loadCmsState()
  appendActivity(state, {
    actorEmail,
    action,
    section: 'auth',
    summary,
  })
  await writeStoreJson(CMS_STATE_KEY, state)
}

export async function getPublicContent(useDraft = false) {
  const state = await loadCmsState()
  const source = useDraft ? state.draft : state.published
  return {
    content: source,
    sectionMeta: state.sectionMeta,
    preview: useDraft,
    updatedAt: state.updatedAt,
  }
}

export async function getAdminState() {
  return loadCmsState()
}

export async function saveDraftSection(sectionKey, data, actorEmail) {
  if (!SECTION_KEYS.includes(sectionKey)) {
    throw new Error(`Unknown section: ${sectionKey}`)
  }
  const state = await loadCmsState()
  const defaults = createDefaultCmsDocument()
  const sanitized = sanitizeSectionData(sectionKey, data, defaults[sectionKey])
  const now = new Date().toISOString()

  state.draft[sectionKey] = sanitized
  state.sectionMeta[sectionKey] = {
    ...state.sectionMeta[sectionKey],
    hasUnpublishedChanges: true,
    lastSavedAt: now,
  }
  state.updatedAt = now

  appendActivity(state, {
    actorEmail,
    action: 'save_draft',
    section: sectionKey,
    summary: `Saved draft changes to ${sectionKey}`,
  })

  await writeStoreJson(CMS_STATE_KEY, state)
  return state
}

export async function publishSection(sectionKey, actorEmail) {
  if (!SECTION_KEYS.includes(sectionKey)) {
    throw new Error(`Unknown section: ${sectionKey}`)
  }
  const state = await loadCmsState()
  const now = new Date().toISOString()

  state.published[sectionKey] = JSON.parse(JSON.stringify(state.draft[sectionKey]))
  state.sectionMeta[sectionKey] = {
    ...state.sectionMeta[sectionKey],
    published: true,
    hasUnpublishedChanges: false,
    lastSavedAt: state.sectionMeta[sectionKey].lastSavedAt || now,
    lastPublishedAt: now,
  }
  state.updatedAt = now

  appendActivity(state, {
    actorEmail,
    action: 'publish',
    section: sectionKey,
    summary: `Published ${sectionKey} updates to live website`,
  })

  await writeStoreJson(CMS_STATE_KEY, state)
  return state
}

export async function unpublishSection(sectionKey, actorEmail) {
  if (!SECTION_KEYS.includes(sectionKey)) {
    throw new Error(`Unknown section: ${sectionKey}`)
  }
  const state = await loadCmsState()
  const defaults = createDefaultCmsDocument()
  const now = new Date().toISOString()

  // Revert live section to default baseline and mark section unpublished
  state.published[sectionKey] = defaults[sectionKey]
  state.sectionMeta[sectionKey] = {
    ...state.sectionMeta[sectionKey],
    published: false,
    hasUnpublishedChanges: true,
  }
  state.updatedAt = now

  appendActivity(state, {
    actorEmail,
    action: 'unpublish',
    section: sectionKey,
    summary: `Unpublished custom ${sectionKey} changes (reverted live view to baseline)`,
  })

  await writeStoreJson(CMS_STATE_KEY, state)
  return state
}

export async function publishAllSections(actorEmail) {
  const state = await loadCmsState()
  const now = new Date().toISOString()

  for (const key of SECTION_KEYS) {
    state.published[key] = JSON.parse(JSON.stringify(state.draft[key]))
    state.sectionMeta[key] = {
      ...state.sectionMeta[key],
      published: true,
      hasUnpublishedChanges: false,
      lastSavedAt: state.sectionMeta[key].lastSavedAt || now,
      lastPublishedAt: now,
    }
  }
  state.updatedAt = now

  appendActivity(state, {
    actorEmail,
    action: 'publish',
    section: 'all',
    summary: 'Published all CMS sections to live website',
  })

  await writeStoreJson(CMS_STATE_KEY, state)
  return state
}

export async function resetSectionToDefaults(sectionKey, actorEmail) {
  if (!SECTION_KEYS.includes(sectionKey)) {
    throw new Error(`Unknown section: ${sectionKey}`)
  }
  const state = await loadCmsState()
  const defaults = createDefaultCmsDocument()
  const now = new Date().toISOString()

  state.draft[sectionKey] = defaults[sectionKey]
  state.sectionMeta[sectionKey] = {
    ...state.sectionMeta[sectionKey],
    hasUnpublishedChanges: true,
    lastSavedAt: now,
  }
  state.updatedAt = now

  appendActivity(state, {
    actorEmail,
    action: 'reset',
    section: sectionKey,
    summary: `Reset ${sectionKey} draft to default content`,
  })

  await writeStoreJson(CMS_STATE_KEY, state)
  return state
}

export async function uploadCmsMedia({ buffer, mimeType, originalName, actorEmail }) {
  const uploaded = await saveUploadedImage({ buffer, mimeType, originalName })
  const state = await loadCmsState()
  appendActivity(state, {
    actorEmail,
    action: 'upload_media',
    section: 'media',
    summary: `Uploaded image ${uploaded.fileName} (${Math.round(uploaded.size / 1024)} KB)`,
  })
  await writeStoreJson(CMS_STATE_KEY, state)
  return uploaded
}

export async function removeCmsMedia(url, actorEmail) {
  const removed = await deleteUploadedMediaUrl(url)
  const state = await loadCmsState()
  appendActivity(state, {
    actorEmail,
    action: 'delete_media',
    section: 'media',
    summary: removed ? `Deleted uploaded media ${url}` : `Removed media reference ${url}`,
  })
  await writeStoreJson(CMS_STATE_KEY, state)
  return { removed }
}

export function getUploadedMedia(fileName) {
  return readUploadedMediaFile(fileName)
}
