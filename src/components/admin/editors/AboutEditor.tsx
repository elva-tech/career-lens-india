import { Plus, Trash2 } from 'lucide-react'
import type { AboutSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface AboutEditorProps {
  value: AboutSectionData
  onChange: (next: AboutSectionData) => void
  showPreview: boolean
}

export function AboutEditor({ value, onChange, showPreview }: AboutEditorProps) {
  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-section-alt p-6 shadow-sm">
          <p className="text-xs font-semibold text-secondary uppercase">About & Vision Preview</p>
          <h3 className="mt-1 font-serif text-2xl text-primary">{value.title}</h3>
          <blockquote className="mt-3 font-serif text-xl text-slate-700">&ldquo;{value.visionQuote}&rdquo;</blockquote>
          <p className="mt-3 text-sm text-muted">{value.introduction}</p>
          <p className="mt-2 text-sm text-slate-700">{value.mission}</p>
        </div>
      )}

      <EditorCard title="About, Mission & Vision" subtitle="Edit company introduction, mission, vision quote, badges, and feature photograph.">
        <TextField label="Section Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
        <TextAreaField
          label="Company Introduction"
          rows={3}
          value={value.introduction}
          onChange={(introduction) => onChange({ ...value, introduction })}
        />
        <TextAreaField
          label="Mission Statement"
          rows={3}
          value={value.mission}
          onChange={(mission) => onChange({ ...value, mission })}
        />
        <TextAreaField
          label="Vision Quote"
          rows={2}
          value={value.visionQuote}
          onChange={(visionQuote) => onChange({ ...value, visionQuote })}
        />
        <TextField
          label="Badges (comma-separated)"
          value={value.badges.join(', ')}
          onChange={(raw) =>
            onChange({
              ...value,
              badges: raw
                .split(',')
                .map((b) => b.trim())
                .filter(Boolean),
            })
          }
        />
        <ImageUploaderField
          label="About / Team Photograph (Optional)"
          value={value.heroImage}
          onChange={(heroImage) => onChange({ ...value, heroImage })}
        />
      </EditorCard>

      <EditorCard
        title={`Team Details (${value.team.length})`}
        subtitle="Manage team member bios and photographs."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                team: [
                  ...value.team,
                  {
                    id: `team-${Date.now()}`,
                    name: 'Team Member',
                    role: 'Advisor',
                    bio: '',
                    image: '',
                    status: 'draft',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Member
          </button>
        }
      >
        <div className="space-y-4">
          {value.team.map((tm, idx) => (
            <div key={tm.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-primary">{tm.name}</span>
                  <StatusBadgeToggle
                    status={tm.status}
                    onChange={(status) => {
                      const next = [...value.team]
                      next[idx] = { ...tm, status }
                      onChange({ ...value, team: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, team: value.team.filter((_, i) => i !== idx) })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Name"
                  value={tm.name}
                  onChange={(name) => {
                    const next = [...value.team]
                    next[idx] = { ...tm, name }
                    onChange({ ...value, team: next })
                  }}
                />
                <TextField
                  label="Role"
                  value={tm.role}
                  onChange={(role) => {
                    const next = [...value.team]
                    next[idx] = { ...tm, role }
                    onChange({ ...value, team: next })
                  }}
                />
              </div>
              <TextAreaField
                label="Bio"
                rows={2}
                value={tm.bio}
                onChange={(bio) => {
                  const next = [...value.team]
                  next[idx] = { ...tm, bio }
                  onChange({ ...value, team: next })
                }}
              />
              <ImageUploaderField
                label="Photograph"
                value={tm.image}
                onChange={(image) => {
                  const next = [...value.team]
                  next[idx] = { ...tm, image }
                  onChange({ ...value, team: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>
    </div>
  )
}
