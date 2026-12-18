import type { ReactNode } from 'react'

export function EditorCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <h3 className="font-serif text-xl text-primary">{title}</h3>
          {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: 'text' | 'email' | 'url' | 'number'
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/15"
      />
    </label>
  )
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
  placeholder?: string
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-slate-700">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/15"
      />
    </label>
  )
}

export function StatusBadgeToggle({
  status,
  onChange,
}: {
  status: 'published' | 'draft'
  onChange: (next: 'published' | 'draft') => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(status === 'published' ? 'draft' : 'published')}
      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
        status === 'published'
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-200'
      }`}
    >
      {status === 'published' ? 'Published' : 'Draft'}
    </button>
  )
}
