import { Plus, Trash2 } from 'lucide-react'
import type { RoadmapsSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface RoadmapsEditorProps {
  value: RoadmapsSectionData
  onChange: (next: RoadmapsSectionData) => void
  showPreview: boolean
}

export function RoadmapsEditor({ value, onChange, showPreview }: RoadmapsEditorProps) {
  const addRoadmap = () => {
    onChange({
      ...value,
      items: [
        ...value.items,
        {
          id: `rm-${Date.now()}`,
          title: 'New Career Roadmap',
          stage: 'Engineering Students',
          summary: '',
          steps: ['Step 1: Build fundamentals'],
          skills: ['Problem Solving'],
          education: 'B.E. / B.Tech',
          opportunities: ['Software Engineer'],
          mediaUrl: '',
          linkLabel: 'Explore Path',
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
        <div className="rounded-2xl border border-secondary/30 bg-section-dark p-6 text-white shadow-sm">
          <p className="text-xs font-semibold text-secondary uppercase">Roadmaps Preview</p>
          <h3 className="mt-1 font-serif text-2xl">{value.title}</h3>
          <p className="text-sm text-white/70">{value.subtitle}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {value.journeySteps.map((step) => (
              <span key={step} className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs">
                {step}
              </span>
            ))}
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {value.items
              .filter((r) => r.status === 'published')
              .sort((a, b) => a.order - b.order)
              .map((rm) => (
                <div key={rm.id} className="rounded-xl border border-white/15 bg-white/10 p-4">
                  <p className="text-[11px] font-semibold text-secondary uppercase">{rm.stage}</p>
                  <p className="mt-1 font-semibold">{rm.title}</p>
                  <p className="mt-1 text-xs text-white/75">{rm.summary}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      <EditorCard title="Career Journey Header & Milestones" subtitle="Manage the Career Roadmaps section title and journey milestones.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Section Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
          <TextField label="Section Subtitle" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
        </div>
        <TextField
          label="Journey Milestones (comma-separated)"
          value={value.journeySteps.join(', ')}
          onChange={(raw) =>
            onChange({
              ...value,
              journeySteps: raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </EditorCard>

      <EditorCard
        title={`Career Roadmaps (${value.items.length})`}
        subtitle="Create, edit, and remove career roadmaps with steps, skills, education, opportunities, and supporting media."
        action={
          <button
            type="button"
            onClick={addRoadmap}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Roadmap
          </button>
        }
      >
        <div className="space-y-5">
          {value.items.map((rm, idx) => (
            <div key={rm.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-primary">#{idx + 1}</span>
                  <span className="font-semibold text-slate-800">{rm.title}</span>
                  <StatusBadgeToggle
                    status={rm.status}
                    onChange={(status) => {
                      const next = [...value.items]
                      next[idx] = { ...rm, status }
                      onChange({ ...value, items: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, items: value.items.filter((_, i) => i !== idx) })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Roadmap Title"
                  value={rm.title}
                  onChange={(title) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, title }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Target Stage"
                  value={rm.stage}
                  onChange={(stage) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, stage }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Education Pathway"
                  value={rm.education}
                  onChange={(education) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, education }
                    onChange({ ...value, items: next })
                  }}
                />
              </div>

              <TextAreaField
                label="Summary"
                rows={2}
                value={rm.summary}
                onChange={(summary) => {
                  const next = [...value.items]
                  next[idx] = { ...rm, summary }
                  onChange({ ...value, items: next })
                }}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <TextAreaField
                  label="Steps (one per line)"
                  rows={4}
                  value={rm.steps.join('\n')}
                  onChange={(raw) => {
                    const next = [...value.items]
                    next[idx] = {
                      ...rm,
                      steps: raw
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextAreaField
                  label="Key Skills (comma-separated)"
                  rows={4}
                  value={rm.skills.join(', ')}
                  onChange={(raw) => {
                    const next = [...value.items]
                    next[idx] = {
                      ...rm,
                      skills: raw
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextAreaField
                  label="Career Opportunities (comma-separated)"
                  rows={4}
                  value={rm.opportunities.join(', ')}
                  onChange={(raw) => {
                    const next = [...value.items]
                    next[idx] = {
                      ...rm,
                      opportunities: raw
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }
                    onChange({ ...value, items: next })
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="CTA Label"
                  value={rm.linkLabel}
                  onChange={(linkLabel) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, linkLabel }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="CTA Link"
                  value={rm.linkHref}
                  onChange={(linkHref) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, linkHref }
                    onChange({ ...value, items: next })
                  }}
                />
                <TextField
                  label="Display Order"
                  type="number"
                  value={String(rm.order)}
                  onChange={(val) => {
                    const next = [...value.items]
                    next[idx] = { ...rm, order: Number(val) || idx + 1 }
                    onChange({ ...value, items: next })
                  }}
                />
              </div>

              <ImageUploaderField
                label="Supporting Media / Illustration (Optional)"
                value={rm.mediaUrl}
                onChange={(mediaUrl) => {
                  const next = [...value.items]
                  next[idx] = { ...rm, mediaUrl }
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
