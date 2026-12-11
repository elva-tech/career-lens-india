import { Plus, Trash2 } from 'lucide-react'
import type { ProgramsSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface ProgramsEditorProps {
  value: ProgramsSectionData
  onChange: (next: ProgramsSectionData) => void
  showPreview: boolean
}

const ICON_OPTIONS = ['chart', 'building', 'git-branch', 'map', 'user-check', 'message', 'presentation', 'mic']

export function ProgramsEditor({ value, onChange, showPreview }: ProgramsEditorProps) {
  const addProgram = () => {
    onChange({
      ...value,
      items: [
        ...value.items,
        {
          id: `prog-${Date.now()}`,
          title: 'New Program',
          category: 'Career Support',
          description: '',
          icon: 'chart',
          image: '',
          linkLabel: 'Learn More',
          linkHref: '/contact',
          status: 'draft',
          order: value.items.length + 1,
        },
      ],
    })
  }

  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold text-secondary uppercase">Programs Preview (Published Items)</p>
          <h3 className="mt-1 font-serif text-2xl text-primary">{value.title}</h3>
          <p className="text-sm text-muted">{value.subtitle}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {value.items
              .filter((p) => p.status === 'published')
              .sort((a, b) => a.order - b.order)
              .map((prog) => (
                <div key={prog.id} className="rounded-xl border border-border bg-page p-4">
                  {prog.image && <img src={prog.image} alt={prog.title} className="mb-3 h-24 w-full rounded-lg object-cover" />}
                  <span className="text-[10px] font-semibold text-secondary uppercase">{prog.category}</span>
                  <p className="mt-1 text-sm font-semibold text-primary">{prog.title}</p>
                  {prog.description && <p className="mt-1 line-clamp-2 text-xs text-muted">{prog.description}</p>}
                </div>
              ))}
          </div>
        </div>
      )}

      <EditorCard title="Programs Section Header" subtitle="Customize heading, description, and CTA button text.">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Section Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
          <TextField label="Section Subtitle" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
          <TextField label="CTA Button Label" value={value.ctaLabel} onChange={(ctaLabel) => onChange({ ...value, ctaLabel })} />
        </div>
      </EditorCard>

      <EditorCard
        title={`Programs (${value.items.length})`}
        subtitle="Create, edit, publish/unpublish, or upload images for CareerLens programs."
        action={
          <button
            type="button"
            onClick={addProgram}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Program
          </button>
        }
      >
        <div className="space-y-4">
          {value.items.map((item, idx) => (
            <div key={item.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-primary">#{idx + 1}</span>
                  <span className="font-semibold text-slate-800">{item.title || 'Untitled Program'}</span>
                  <StatusBadgeToggle
                    status={item.status}
                    onChange={(status) => {
                      const next = [...value.items]
                      next[idx] = { ...item, status }
                      onChange({ ...value, items: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, items: value.items.filter((_, i) => i !== idx) })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Program Title"
                  value={item.title}
                  onChange={(title) => {
                    const next = [...value.items]
                    next[idx] = { ...item, title }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Category"
                  value={item.category}
                  onChange={(category) => {
                    const next = [...value.items]
                    next[idx] = { ...item, category }
                    onChange({ ...value, items: next })
                  }}
                />
                <label className="block space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700">Icon</span>
                  <select
                    value={item.icon}
                    onChange={(e) => {
                      const next = [...value.items]
                      next[idx] = { ...item, icon: e.target.value }
                      onChange({ ...value, items: next })
                    }}
                    className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-secondary"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <TextAreaField
                label="Description"
                rows={2}
                value={item.description}
                onChange={(description) => {
                  const next = [...value.items]
                  next[idx] = { ...item, description }
                  onChange({ ...value, items: next })
                }}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Link Label"
                  value={item.linkLabel}
                  onChange={(linkLabel) => {
                    const next = [...value.items]
                    next[idx] = { ...item, linkLabel }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Link URL"
                  value={item.linkHref}
                  onChange={(linkHref) => {
                    const next = [...value.items]
                    next[idx] = { ...item, linkHref }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Display Order"
                  type="number"
                  value={String(item.order)}
                  onChange={(val) => {
                    const next = [...value.items]
                    next[idx] = { ...item, order: Number(val) || idx + 1 }
                    onChange({ ...value, items: next })
                  }}
                />
              </div>

              <ImageUploaderField
                label="Program Image (Optional)"
                value={item.image}
                onChange={(image) => {
                  const next = [...value.items]
                  next[idx] = { ...item, image }
                  onChange({ ...value, items: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>
    </div>
  )
}
