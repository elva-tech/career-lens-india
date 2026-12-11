import { Plus, Trash2 } from 'lucide-react'
import type { CounsellingSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface CounsellingEditorProps {
  value: CounsellingSectionData
  onChange: (next: CounsellingSectionData) => void
  showPreview: boolean
}

export function CounsellingEditor({ value, onChange, showPreview }: CounsellingEditorProps) {
  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-primary p-6 text-white shadow-sm">
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">{value.eyebrow}</p>
          <h3 className="mt-2 font-serif text-3xl">{value.title}</h3>
          <p className="mt-2 text-sm text-white/75">{value.subtitle}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {value.stats.map((s, i) => (
              <div key={i} className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-xs text-white/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <EditorCard title="Counselling Hero & Overview" subtitle="Manage the Counselling page banner, CTA links, and key highlights.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(eyebrow) => onChange({ ...value, eyebrow })} />
          <TextField label="Page Title" value={value.title} onChange={(title) => onChange({ ...value, title })} />
        </div>
        <TextAreaField label="Subtitle / Description" value={value.subtitle} onChange={(subtitle) => onChange({ ...value, subtitle })} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Primary CTA Label"
            value={value.primaryCtaLabel}
            onChange={(primaryCtaLabel) => onChange({ ...value, primaryCtaLabel })}
          />
          <TextField
            label="Primary CTA Link"
            value={value.primaryCtaHref}
            onChange={(primaryCtaHref) => onChange({ ...value, primaryCtaHref })}
          />
          <TextField
            label="Secondary CTA Label"
            value={value.secondaryCtaLabel}
            onChange={(secondaryCtaLabel) => onChange({ ...value, secondaryCtaLabel })}
          />
        </div>
        <ImageUploaderField
          label="Counselling Banner Image (Optional)"
          value={value.heroImage}
          onChange={(heroImage) => onChange({ ...value, heroImage })}
        />
      </EditorCard>

      <EditorCard
        title="Key Counselling Stats"
        subtitle="Manage the metric highlight boxes shown below the Counselling hero."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                stats: [...value.stats, { value: '100%', label: 'New Metric' }],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Stat
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {value.stats.map((st, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-border bg-page/50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-secondary">Stat #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, stats: value.stats.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <TextField
                label="Value"
                value={st.value}
                onChange={(val) => {
                  const next = [...value.stats]
                  next[idx] = { ...st, value: val }
                  onChange({ ...value, stats: next })
                }}
              />
              <TextField
                label="Label"
                value={st.label}
                onChange={(label) => {
                  const next = [...value.stats]
                  next[idx] = { ...st, label }
                  onChange({ ...value, stats: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard
        title="Counselling Services & Featured Resources"
        subtitle="Manage service details, descriptions, images, links, and publish state."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                services: [
                  ...value.services,
                  {
                    id: `srv-${Date.now()}`,
                    title: 'New Counselling Service',
                    description: '',
                    image: '',
                    linkLabel: 'Explore',
                    linkHref: '#preference-builder',
                    icon: 'list-checks',
                    status: 'draft',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Service
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Services Section Title"
            value={value.servicesTitle}
            onChange={(servicesTitle) => onChange({ ...value, servicesTitle })}
          />
          <TextField
            label="Services Section Subtitle"
            value={value.servicesSubtitle}
            onChange={(servicesSubtitle) => onChange({ ...value, servicesSubtitle })}
          />
        </div>

        <div className="space-y-4">
          {value.services.map((srv, idx) => (
            <div key={srv.id} className="space-y-3 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-primary">{srv.title}</span>
                  <StatusBadgeToggle
                    status={srv.status}
                    onChange={(status) => {
                      const next = [...value.services]
                      next[idx] = { ...srv, status }
                      onChange({ ...value, services: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, services: value.services.filter((_, i) => i !== idx) })}
                  className="text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <TextField
                  label="Service Title"
                  value={srv.title}
                  onChange={(title) => {
                    const next = [...value.services]
                    next[idx] = { ...srv, title }
                    onChange({ ...value, services: next })
                  }}
                />
                <TextField
                  label="Link Label"
                  value={srv.linkLabel}
                  onChange={(linkLabel) => {
                    const next = [...value.services]
                    next[idx] = { ...srv, linkLabel }
                    onChange({ ...value, services: next })
                  }}
                />
                <TextField
                  label="Link URL"
                  value={srv.linkHref}
                  onChange={(linkHref) => {
                    const next = [...value.services]
                    next[idx] = { ...srv, linkHref }
                    onChange({ ...value, services: next })
                  }}
                />
              </div>
              <TextAreaField
                label="Service Description"
                rows={2}
                value={srv.description}
                onChange={(description) => {
                  const next = [...value.services]
                  next[idx] = { ...srv, description }
                  onChange({ ...value, services: next })
                }}
              />
              <ImageUploaderField
                label="Service Image (Optional)"
                value={srv.image}
                onChange={(image) => {
                  const next = [...value.services]
                  next[idx] = { ...srv, image }
                  onChange({ ...value, services: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard title="Counselling Contact & Official Guide Links" subtitle="Manage counselling desk contact details and KEA links.">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Counselling Phone"
            value={value.contactPhone}
            onChange={(contactPhone) => onChange({ ...value, contactPhone })}
          />
          <TextField
            label="Counselling WhatsApp URL"
            value={value.contactWhatsapp}
            onChange={(contactWhatsapp) => onChange({ ...value, contactWhatsapp })}
          />
          <TextField
            label="Counselling Email"
            value={value.contactEmail}
            onChange={(contactEmail) => onChange({ ...value, contactEmail })}
          />
        </div>
        <TextAreaField
          label="Counselling Contact Note"
          rows={2}
          value={value.contactNote}
          onChange={(contactNote) => onChange({ ...value, contactNote })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Printable Guide Heading"
            value={value.guideTitle}
            onChange={(guideTitle) => onChange({ ...value, guideTitle })}
          />
          <TextField
            label="Official KEA Portal URL"
            value={value.keaPortalLink}
            onChange={(keaPortalLink) => onChange({ ...value, keaPortalLink })}
          />
        </div>
        <TextAreaField
          label="Printable Guide Description"
          rows={2}
          value={value.guideDescription}
          onChange={(guideDescription) => onChange({ ...value, guideDescription })}
        />
        <TextAreaField
          label="Official KEA Disclaimer Description"
          rows={2}
          value={value.keaDescription}
          onChange={(keaDescription) => onChange({ ...value, keaDescription })}
        />
      </EditorCard>
    </div>
  )
}
