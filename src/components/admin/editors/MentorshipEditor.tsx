import { Plus, Trash2 } from 'lucide-react'
import type { MentorshipSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface MentorshipEditorProps {
  value: MentorshipSectionData
  onChange: (next: MentorshipSectionData) => void
  showPreview: boolean
}

export function MentorshipEditor({ value, onChange, showPreview }: MentorshipEditorProps) {
  const addMentor = () => {
    onChange({
      ...value,
      mentors: [
        ...value.mentors,
        {
          id: `mentor-${Date.now()}`,
          name: 'New Mentor',
          role: 'Industry Mentor',
          expertise: ['Career Strategy'],
          experience: '',
          description: '',
          image: '',
          linkLabel: 'Connect',
          linkHref: '/contact',
          status: 'draft',
          order: value.mentors.length + 1,
        },
      ],
    })
  }

  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold text-secondary uppercase">Mentorship Preview</p>
          <h3 className="mt-1 font-serif text-2xl text-primary">{value.title}</h3>
          <p className="text-sm text-muted">{value.subtitle}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {value.mentors
              .filter((m) => m.status === 'published')
              .sort((a, b) => a.order - b.order)
              .map((mentor) => (
                <div key={mentor.id} className="flex gap-4 rounded-xl border border-border bg-page p-4">
                  {mentor.image && (
                    <img src={mentor.image} alt={mentor.name} className="h-16 w-16 shrink-0 rounded-xl object-cover object-top" />
                  )}
                  <div>
                    <p className="font-semibold text-primary">{mentor.name}</p>
                    <p className="text-xs font-medium text-secondary">{mentor.role}</p>
                    <p className="mt-1 text-xs text-muted">{mentor.experience}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      <EditorCard title="Mentorship Section Header" subtitle="Manage mentorship heading and description.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Section Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
          <TextField label="Section Subtitle" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
        </div>
      </EditorCard>

      <EditorCard
        title={`Mentor Profiles (${value.mentors.length})`}
        subtitle="Manage mentor profiles, expertise, experience, descriptions, photographs, and links."
        action={
          <button
            type="button"
            onClick={addMentor}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Mentor
          </button>
        }
      >
        <div className="space-y-4">
          {value.mentors.map((mentor, idx) => (
            <div key={mentor.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-primary">{mentor.name}</span>
                  <StatusBadgeToggle
                    status={mentor.status}
                    onChange={(status) => {
                      const next = [...value.mentors]
                      next[idx] = { ...mentor, status }
                      onChange({ ...value, mentors: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, mentors: value.mentors.filter((_, i) => i !== idx) })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Mentor Name"
                  value={mentor.name}
                  onChange={(name) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, name }
                    onChange({ ...value, mentors: next })
                  }}
                />
                <TextField
                  label="Role / Title"
                  value={mentor.role}
                  onChange={(role) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, role }
                    onChange({ ...value, mentors: next })
                  }}
                />
                <TextField
                  label="Experience"
                  value={mentor.experience}
                  onChange={(experience) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, experience }
                    onChange({ ...value, mentors: next })
                  }}
                />
              </div>

              <TextField
                label="Expertise Areas (comma-separated)"
                value={mentor.expertise.join(', ')}
                onChange={(raw) => {
                  const next = [...value.mentors]
                  next[idx] = {
                    ...mentor,
                    expertise: raw
                      .split(',')
                      .map((e) => e.trim())
                      .filter(Boolean),
                  }
                  onChange({ ...value, mentors: next })
                }}
              />

              <TextAreaField
                label="Description / Bio"
                rows={2}
                value={mentor.description}
                onChange={(description) => {
                  const next = [...value.mentors]
                  next[idx] = { ...mentor, description }
                  onChange({ ...value, mentors: next })
                }}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Link Label"
                  value={mentor.linkLabel}
                  onChange={(linkLabel) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, linkLabel }
                    onChange({ ...value, mentors: next })
                  }}
                />
                <TextField
                  label="Profile / Contact Link"
                  value={mentor.linkHref}
                  onChange={(linkHref) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, linkHref }
                    onChange({ ...value, mentors: next })
                  }}
                />
                <TextField
                  label="Display Order"
                  type="number"
                  value={String(mentor.order)}
                  onChange={(val) => {
                    const next = [...value.mentors]
                    next[idx] = { ...mentor, order: Number(val) || idx + 1 }
                    onChange({ ...value, mentors: next })
                  }}
                />
              </div>

              <ImageUploaderField
                label="Mentor Photograph"
                value={mentor.image}
                onChange={(image) => {
                  const next = [...value.mentors]
                  next[idx] = { ...mentor, image }
                  onChange({ ...value, mentors: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>
    </div>
  )
}
