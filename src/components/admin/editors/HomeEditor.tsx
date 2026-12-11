import { Plus, Trash2 } from 'lucide-react'
import type { HomeSectionData } from '../../../types/cms'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface HomeEditorProps {
  value: HomeSectionData
  onChange: (next: HomeSectionData) => void
  showPreview: boolean
}

export function HomeEditor({ value, onChange, showPreview }: HomeEditorProps) {
  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-primary p-6 text-white shadow-md">
          <p className="text-[11px] font-semibold tracking-wider text-secondary uppercase">Live Hero Preview</p>
          {value.banner.enabled && (
            <div className="mt-3 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs text-white/90">
              {value.banner.text}{' '}
              <span className="font-semibold text-secondary underline">{value.banner.linkLabel}</span>
            </div>
          )}
          <span className="mt-4 inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase">
            {value.badge}
          </span>
          <h3 className="mt-3 font-serif text-3xl">{value.heroTitle}</h3>
          <p className="mt-2 max-w-2xl text-sm text-white/75">{value.heroSubtitle}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <span className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-primary">
              {value.heroPrimaryCtaLabel}
            </span>
            <span className="rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
              {value.heroSecondaryCtaLabel}
            </span>
          </div>
        </div>
      )}

      <EditorCard title="Hero Content & Call-to-Action Links" subtitle="Manage main hero badge, headline, description, and CTA buttons.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Top Badge" value={value.badge} onChange={(badge) => onChange({ ...value, badge })} />
          <TextField label="Hero Headline" value={value.heroTitle} onChange={(heroTitle) => onChange({ ...value, heroTitle })} />
        </div>
        <TextAreaField
          label="Hero Subtitle / Description"
          value={value.heroSubtitle}
          onChange={(heroSubtitle) => onChange({ ...value, heroSubtitle })}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Primary CTA Label"
            value={value.heroPrimaryCtaLabel}
            onChange={(heroPrimaryCtaLabel) => onChange({ ...value, heroPrimaryCtaLabel })}
          />
          <TextField
            label="Primary CTA Link"
            value={value.heroPrimaryCtaHref}
            onChange={(heroPrimaryCtaHref) => onChange({ ...value, heroPrimaryCtaHref })}
          />
          <TextField
            label="Secondary CTA Label"
            value={value.heroSecondaryCtaLabel}
            onChange={(heroSecondaryCtaLabel) => onChange({ ...value, heroSecondaryCtaLabel })}
          />
        </div>
      </EditorCard>

      <EditorCard title="Announcement Banner" subtitle="Optional banner displayed on the Home hero section.">
        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={value.banner.enabled}
            onChange={(e) => onChange({ ...value, banner: { ...value.banner, enabled: e.target.checked } })}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Show announcement banner on public Home page
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <TextField
              label="Banner Text"
              value={value.banner.text}
              onChange={(text) => onChange({ ...value, banner: { ...value.banner, text } })}
            />
          </div>
          <TextField
            label="Banner Link Label"
            value={value.banner.linkLabel}
            onChange={(linkLabel) => onChange({ ...value, banner: { ...value.banner, linkLabel } })}
          />
        </div>
        <TextField
          label="Banner Link URL"
          value={value.banner.linkHref}
          onChange={(linkHref) => onChange({ ...value, banner: { ...value.banner, linkHref } })}
        />
      </EditorCard>

      <EditorCard
        title="Student Questions (Sound Familiar?)"
        subtitle="Manage heading and problem statements shown below the hero."
        action={
          <button
            type="button"
            onClick={() => onChange({ ...value, problems: [...value.problems, 'New student question'] })}
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Question
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Section Title" value={value.problemsTitle} onChange={(problemsTitle) => onChange({ ...value, problemsTitle })} />
          <TextField label="Section Subtitle" value={value.problemsSubtitle} onChange={(problemsSubtitle) => onChange({ ...value, problemsSubtitle })} />
        </div>
        <div className="space-y-2.5">
          {value.problems.map((prob, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={prob}
                onChange={(e) => {
                  const next = [...value.problems]
                  next[idx] = e.target.value
                  onChange({ ...value, problems: next })
                }}
                className="flex-1 rounded-xl border border-border px-3.5 py-2 text-sm outline-none focus:border-secondary"
              />
              <button
                type="button"
                onClick={() => onChange({ ...value, problems: value.problems.filter((_, i) => i !== idx) })}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                aria-label="Remove question"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <TextField
          label="Conclusion Banner Text"
          value={value.problemsConclusion}
          onChange={(problemsConclusion) => onChange({ ...value, problemsConclusion })}
        />
      </EditorCard>

      <EditorCard
        title="How We Help Students (Stages)"
        subtitle="Manage student stage cards such as 10th, PUC, Engineering, Placements, Parents, and Colleges."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                studentStages: [
                  ...value.studentStages,
                  { id: `stage-${Date.now()}`, title: 'New Audience Stage', description: '', icon: 'graduation' },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Stage
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Section Title" value={value.howWeHelpTitle} onChange={(howWeHelpTitle) => onChange({ ...value, howWeHelpTitle })} />
          <TextField label="Section Subtitle" value={value.howWeHelpSubtitle} onChange={(howWeHelpSubtitle) => onChange({ ...value, howWeHelpSubtitle })} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {value.studentStages.map((stage, idx) => (
            <div key={stage.id} className="space-y-2.5 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary">Stage #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, studentStages: value.studentStages.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <TextField
                label="Stage Title"
                value={stage.title}
                onChange={(title) => {
                  const next = [...value.studentStages]
                  next[idx] = { ...stage, title }
                  onChange({ ...value, studentStages: next })
                }}
              />
              <TextAreaField
                label="Description"
                rows={2}
                value={stage.description}
                onChange={(description) => {
                  const next = [...value.studentStages]
                  next[idx] = { ...stage, description }
                  onChange({ ...value, studentStages: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard
        title="Platform Features & Initiatives (Add New Features)"
        subtitle="Add brand-new feature cards, tools, or initiatives directly to the Home page."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                customFeatures: [
                  ...value.customFeatures,
                  {
                    id: `feat-${Date.now()}`,
                    badge: 'New Feature',
                    title: 'New Platform Feature',
                    description: 'Describe this new CareerLens feature or initiative.',
                    image: '',
                    linkLabel: 'Explore',
                    linkHref: '/contact',
                    status: 'published',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Feature
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Features Section Title"
            value={value.customFeaturesTitle}
            onChange={(customFeaturesTitle) => onChange({ ...value, customFeaturesTitle })}
          />
          <TextField
            label="Features Section Subtitle"
            value={value.customFeaturesSubtitle}
            onChange={(customFeaturesSubtitle) => onChange({ ...value, customFeaturesSubtitle })}
          />
        </div>
        {value.customFeatures.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-page/40 p-4 text-xs text-muted">
            No custom features added yet. Click <strong>Add Feature</strong> above to publish new feature cards on the Home page.
          </p>
        ) : (
          <div className="space-y-4">
            {value.customFeatures.map((feat, idx) => (
              <div key={feat.id} className="space-y-3 rounded-xl border border-border bg-page/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">{feat.title}</span>
                    <StatusBadgeToggle
                      status={feat.status}
                      onChange={(status) => {
                        const next = [...value.customFeatures]
                        next[idx] = { ...feat, status }
                        onChange({ ...value, customFeatures: next })
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, customFeatures: value.customFeatures.filter((_, i) => i !== idx) })}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    label="Badge"
                    value={feat.badge}
                    onChange={(badge) => {
                      const next = [...value.customFeatures]
                      next[idx] = { ...feat, badge }
                      onChange({ ...value, customFeatures: next })
                    }}
                  />
                  <TextField
                    label="Title"
                    value={feat.title}
                    onChange={(title) => {
                      const next = [...value.customFeatures]
                      next[idx] = { ...feat, title }
                      onChange({ ...value, customFeatures: next })
                    }}
                  />
                </div>
                <TextAreaField
                  label="Description"
                  rows={2}
                  value={feat.description}
                  onChange={(description) => {
                    const next = [...value.customFeatures]
                    next[idx] = { ...feat, description }
                    onChange({ ...value, customFeatures: next })
                  }}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    label="Button Label"
                    value={feat.linkLabel}
                    onChange={(linkLabel) => {
                      const next = [...value.customFeatures]
                      next[idx] = { ...feat, linkLabel }
                      onChange({ ...value, customFeatures: next })
                    }}
                  />
                  <TextField
                    label="Button URL"
                    value={feat.linkHref}
                    onChange={(linkHref) => {
                      const next = [...value.customFeatures]
                      next[idx] = { ...feat, linkHref }
                      onChange({ ...value, customFeatures: next })
                    }}
                  />
                </div>
                <ImageUploaderField
                  label="Feature Image (Optional)"
                  value={feat.image}
                  onChange={(image) => {
                    const next = [...value.customFeatures]
                    next[idx] = { ...feat, image }
                    onChange({ ...value, customFeatures: next })
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </EditorCard>

      <EditorCard
        title="Why Choose CareerLens (Highlights)"
        subtitle="Manage value proposition cards."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                highlights: [...value.highlights, { id: `why-${Date.now()}`, title: 'New Highlight', description: '' }],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Highlight
          </button>
        }
      >
        <TextField label="Highlights Title" value={value.highlightsTitle} onChange={(highlightsTitle) => onChange({ ...value, highlightsTitle })} />
        <div className="grid gap-4 md:grid-cols-2">
          {value.highlights.map((item, idx) => (
            <div key={item.id} className="space-y-2.5 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary">Highlight #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, highlights: value.highlights.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:text-red-700"
                  aria-label="Delete highlight"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <TextField
                label="Title"
                value={item.title}
                onChange={(title) => {
                  const next = [...value.highlights]
                  next[idx] = { ...item, title }
                  onChange({ ...value, highlights: next })
                }}
              />
              <TextAreaField
                label="Description"
                rows={2}
                value={item.description}
                onChange={(description) => {
                  const next = [...value.highlights]
                  next[idx] = { ...item, description }
                  onChange({ ...value, highlights: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard
        title="Upcoming Workshops"
        subtitle="Manage upcoming workshop cards on the Home page."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                workshops: [
                  ...value.workshops,
                  {
                    id: `ws-${Date.now()}`,
                    technology: 'Workshop Topic',
                    date: 'Date — TBA',
                    mode: 'Online / Offline',
                    ctaLabel: 'Register',
                    ctaHref: '/contact',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Workshop
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Section Title" value={value.workshopsTitle} onChange={(workshopsTitle) => onChange({ ...value, workshopsTitle })} />
          <TextField label="Section Subtitle" value={value.workshopsSubtitle} onChange={(workshopsSubtitle) => onChange({ ...value, workshopsSubtitle })} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {value.workshops.map((ws, idx) => (
            <div key={ws.id} className="space-y-3 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary">Workshop #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, workshops: value.workshops.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <TextField
                label="Topic"
                value={ws.technology}
                onChange={(technology) => {
                  const next = [...value.workshops]
                  next[idx] = { ...ws, technology }
                  onChange({ ...value, workshops: next })
                }}
              />
              <TextField
                label="Date"
                value={ws.date}
                onChange={(date) => {
                  const next = [...value.workshops]
                  next[idx] = { ...ws, date }
                  onChange({ ...value, workshops: next })
                }}
              />
              <TextField
                label="Mode"
                value={ws.mode}
                onChange={(mode) => {
                  const next = [...value.workshops]
                  next[idx] = { ...ws, mode }
                  onChange({ ...value, workshops: next })
                }}
              />
              <TextField
                label="Button Link"
                value={ws.ctaHref}
                onChange={(ctaHref) => {
                  const next = [...value.workshops]
                  next[idx] = { ...ws, ctaHref }
                  onChange({ ...value, workshops: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard
        title="FAQs"
        subtitle="Manage frequently asked questions displayed on the Home page."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                faqs: [...value.faqs, { id: `faq-${Date.now()}`, question: 'New Question', answer: '' }],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        }
      >
        <TextField label="FAQ Section Title" value={value.faqsTitle} onChange={(faqsTitle) => onChange({ ...value, faqsTitle })} />
        <div className="space-y-3">
          {value.faqs.map((faq, idx) => (
            <div key={faq.id} className="space-y-3 rounded-xl border border-border bg-page/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-secondary">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, faqs: value.faqs.filter((_, i) => i !== idx) })}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <TextField
                label="Question"
                value={faq.question}
                onChange={(question) => {
                  const next = [...value.faqs]
                  next[idx] = { ...faq, question }
                  onChange({ ...value, faqs: next })
                }}
              />
              <TextAreaField
                label="Answer"
                rows={2}
                value={faq.answer}
                onChange={(answer) => {
                  const next = [...value.faqs]
                  next[idx] = { ...faq, answer }
                  onChange({ ...value, faqs: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>
    </div>
  )
}
