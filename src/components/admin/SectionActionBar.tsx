import { CheckCircle2, Eye, Globe, Loader2, RotateCcw, Save, EyeOff } from 'lucide-react'
import type { CmsSectionKey, SectionPublishMeta } from '../../types/cms'

interface SectionActionBarProps {
  section: CmsSectionKey
  title: string
  description: string
  meta: SectionPublishMeta
  previewHref: string
  showPreview: boolean
  onTogglePreview: () => void
  onSaveDraft: () => void
  onPublish: () => void
  onUnpublish: () => void
  onReset: () => void
  busy: boolean
  dirty: boolean
}

export function SectionActionBar({
  title,
  description,
  meta,
  previewHref,
  showPreview,
  onTogglePreview,
  onSaveDraft,
  onPublish,
  onUnpublish,
  onReset,
  busy,
  dirty,
}: SectionActionBarProps) {
  return (
    <div className="sticky top-0 z-20 mb-6 rounded-2xl border border-border bg-white/95 p-4 shadow-sm backdrop-blur-md sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-2xl text-primary">{title}</h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                meta.published
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {meta.published ? 'Published' : 'Unpublished (Baseline)'}
            </span>
            {(dirty || meta.hasUnpublishedChanges) && (
              <span className="rounded-full bg-secondary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                Unsaved / Draft changes
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePreview}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              showPreview
                ? 'border-secondary bg-secondary/10 text-primary'
                : 'border-border bg-white text-slate-700 hover:bg-section-alt'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>

          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-section-alt"
          >
            <Globe className="h-3.5 w-3.5" />
            Open Draft Site
          </a>

          <button
            type="button"
            disabled={busy}
            onClick={onSaveDraft}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Draft
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onPublish}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-light disabled:opacity-50"
          >
            <Globe className="h-3.5 w-3.5" />
            Save &amp; Publish Live
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onUnpublish}
            title="Revert live public view of this section back to baseline defaults"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
          >
            <EyeOff className="h-3.5 w-3.5" />
            Unpublish
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onReset}
            title="Reset draft fields to default values"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-muted transition-colors hover:text-primary disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
