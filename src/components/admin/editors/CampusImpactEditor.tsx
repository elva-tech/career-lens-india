import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import type { CampusEventItem, CampusImpactSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface CampusImpactEditorProps {
  value: CampusImpactSectionData
  onChange: (next: CampusImpactSectionData) => void
  showPreview: boolean
}

const EVENT_TYPES: CampusEventItem['eventType'][] = [
  'Technology Session',
  'Industrial Workshop',
  'Guest Lecture',
  'Career Guidance',
  'Placement Preparation',
  'Faculty Development',
]

export function CampusImpactEditor({ value, onChange, showPreview }: CampusImpactEditorProps) {
  const sorted = [...value.events].sort((a, b) => a.order - b.order)

  const updateEventsOrder = (reordered: CampusEventItem[]) => {
    onChange({
      ...value,
      events: reordered.map((evt, index) => ({ ...evt, order: index + 1 })),
    })
  }

  const moveEvent = (idx: number, direction: -1 | 1) => {
    const target = idx + direction
    if (target < 0 || target >= sorted.length) return
    const copy = [...sorted]
    const [moved] = copy.splice(idx, 1)
    copy.splice(target, 0, moved)
    updateEventsOrder(copy)
  }

  const addEvent = () => {
    const nextOrder = sorted.length + 1
    updateEventsOrder([
      ...sorted,
      {
        id: `evt-${Date.now()}`,
        slug: `campus-event-${Date.now()}`,
        eventType: 'Industrial Workshop',
        topic: 'New Campus Session',
        institution: 'Partner Institution',
        location: 'Karnataka',
        description: '',
        tags: ['Workshop'],
        images: [],
        date: '',
        featured: true,
        order: nextOrder,
        status: 'draft',
      },
    ])
  }

  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-section-dark p-6 text-white shadow-sm">
          <p className="text-xs font-semibold text-secondary uppercase">Campus Impact Display Order Preview</p>
          <h3 className="mt-1 font-serif text-2xl">{value.title}</h3>
          <ol className="mt-4 space-y-2">
            {sorted
              .filter((e) => e.status === 'published')
              .map((evt, idx) => (
                <li key={evt.id} className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm">
                  <span>
                    <strong className="text-secondary">{idx + 1}.</strong> {evt.eventType}: {evt.topic} — {evt.institution},{' '}
                    {evt.location}
                    {evt.date ? ` · ${evt.date}` : ''}
                  </span>
                </li>
              ))}
          </ol>
        </div>
      )}

      <EditorCard title="Campus Impact Header" subtitle="Manage the Campus Impact heading and overview description.">
        <TextField label="Section Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
        <TextAreaField label="Section Subtitle" rows={2} value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
      </EditorCard>

      <EditorCard
        title={`Campus Events (${sorted.length})`}
        subtitle="Manage event titles, categories, dates, institutions, locations, photos, and display order."
        action={
          <button
            type="button"
            onClick={addEvent}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Event
          </button>
        }
      >
        <div className="space-y-5">
          {sorted.map((evt, idx) => {
            const updateEvt = (patch: Partial<CampusEventItem>) => {
              const next = sorted.map((item, i) => (i === idx ? { ...item, ...patch } : item))
              onChange({ ...value, events: next })
            }

            return (
              <div key={evt.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-primary">{evt.topic}</span>
                    <StatusBadgeToggle
                      status={evt.status}
                      onChange={(status) => updateEvt({ status })}
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEvent(idx, -1)}
                      className="rounded-lg border border-border bg-white p-1.5 text-slate-600 hover:bg-section-alt disabled:opacity-35"
                      title="Move Up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sorted.length - 1}
                      onClick={() => moveEvent(idx, 1)}
                      className="rounded-lg border border-border bg-white p-1.5 text-slate-600 hover:bg-section-alt disabled:opacity-35"
                      title="Move Down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateEventsOrder(sorted.filter((_, i) => i !== idx))}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-slate-700">Category / Event Type</span>
                    <select
                      value={evt.eventType}
                      onChange={(e) => updateEvt({ eventType: e.target.value as CampusEventItem['eventType'] })}
                      className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-secondary"
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <TextField label="Topic / Title" value={evt.topic} onChange={(topic) => updateEvt({ topic })} />
                  <TextField label="Date (Optional)" value={evt.date || ''} onChange={(date) => updateEvt({ date })} placeholder="e.g. 4 July 2026" />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <TextField label="Institution" value={evt.institution} onChange={(institution) => updateEvt({ institution })} />
                  <TextField label="Location" value={evt.location} onChange={(location) => updateEvt({ location })} />
                  <TextField
                    label="Tags (comma-separated)"
                    value={evt.tags.join(', ')}
                    onChange={(raw) =>
                      updateEvt({
                        tags: raw
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                <TextAreaField
                  label="Description"
                  rows={3}
                  value={evt.description}
                  onChange={(description) => updateEvt({ description })}
                />

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={evt.featured}
                      onChange={(e) => updateEvt({ featured: e.target.checked })}
                      className="h-4 w-4 rounded border-border accent-primary"
                    />
                    Featured on Home Page
                  </label>
                </div>

                <div className="space-y-3 rounded-xl border border-border bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-primary">
                      Event Photos ({evt.images.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateEvt({
                          images: [...evt.images, { src: '', alt: `${evt.topic} photo` }],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/15"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Photo Slot
                    </button>
                  </div>

                  {evt.images.map((img, imgIdx) => (
                    <div key={imgIdx} className="space-y-2 rounded-xl border border-border/80 bg-page/40 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-secondary">Photo #{imgIdx + 1}</span>
                        <button
                          type="button"
                          onClick={() => updateEvt({ images: evt.images.filter((_, i) => i !== imgIdx) })}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove Photo Slot
                        </button>
                      </div>
                      <ImageUploaderField
                        label="Photo Source"
                        value={img.src}
                        onChange={(src) => {
                          const nextImgs = [...evt.images]
                          nextImgs[imgIdx] = { ...img, src }
                          updateEvt({ images: nextImgs })
                        }}
                      />
                      <TextField
                        label="Alt Text"
                        value={img.alt}
                        onChange={(alt) => {
                          const nextImgs = [...evt.images]
                          nextImgs[imgIdx] = { ...img, alt }
                          updateEvt({ images: nextImgs })
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </EditorCard>

      <EditorCard title="Partner With Us & Collaborations" subtitle="Manage campus partnership offerings and future collaboration areas.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Partner Section Title"
            value={value.partnerTitle}
            onChange={(partnerTitle) => onChange({ ...value, partnerTitle })}
          />
          <TextField
            label="Collaborations Section Title"
            value={value.collaborationsTitle}
            onChange={(collaborationsTitle) => onChange({ ...value, collaborationsTitle })}
          />
        </div>
        <TextAreaField
          label="Partner Section Subtitle"
          rows={2}
          value={value.partnerSubtitle}
          onChange={(partnerSubtitle) => onChange({ ...value, partnerSubtitle })}
        />
        <TextField
          label="Partner Features (comma-separated)"
          value={value.partnerFeatures.join(', ')}
          onChange={(raw) =>
            onChange({
              ...value,
              partnerFeatures: raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
        <TextAreaField
          label="Future Collaborations Description"
          rows={2}
          value={value.collaborationsDescription}
          onChange={(collaborationsDescription) => onChange({ ...value, collaborationsDescription })}
        />
        <TextAreaField
          label="Topics / Collaboration Areas (one per line)"
          rows={4}
          value={value.collaborationsAreas.join('\n')}
          onChange={(raw) =>
            onChange({
              ...value,
              collaborationsAreas: raw
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </EditorCard>
    </div>
  )
}
