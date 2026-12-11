import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Globe,
  Layers,
  Users,
} from 'lucide-react'
import type { AdminCmsState, CmsSectionKey } from '../../types/cms'

const SECTION_LABELS: Array<{ key: CmsSectionKey; label: string; route: string }> = [
  { key: 'home', label: 'Home Page', route: '/' },
  { key: 'programs', label: 'Programs', route: '/#programs' },
  { key: 'counselling', label: 'Counselling', route: '/counselling' },
  { key: 'roadmaps', label: 'Career Roadmaps', route: '/#journey' },
  { key: 'campusImpact', label: 'Campus Impact', route: '/campus-impact' },
  { key: 'mentorship', label: 'Mentorship', route: '/#mentorship' },
  { key: 'about', label: 'About & Vision', route: '/#vision' },
  { key: 'contact', label: 'Contact & Profiles', route: '/contact' },
]

interface CmsOverviewProps {
  state: AdminCmsState
  onNavigate: (section: CmsSectionKey) => void
  onPublishAll: () => void
  busy: boolean
}

export function CmsOverview({ state, onNavigate, onPublishAll, busy }: CmsOverviewProps) {
  const publishedPrograms = state.published.programs.items.filter((i) => i.status === 'published').length
  const publishedEvents = state.published.campusImpact.events.filter((i) => i.status === 'published').length
  const publishedRoadmaps = state.published.roadmaps.items.filter((i) => i.status === 'published').length
  const publishedMentors = state.published.mentorship.mentors.filter((i) => i.status === 'published').length

  const stats = [
    {
      label: 'Published Programs',
      value: publishedPrograms,
      total: state.draft.programs.items.length,
      icon: Layers,
      section: 'programs' as CmsSectionKey,
      color: 'bg-primary/10 text-primary',
    },
    {
      label: 'Campus Impact Events',
      value: publishedEvents,
      total: state.draft.campusImpact.events.length,
      icon: CalendarDays,
      section: 'campusImpact' as CmsSectionKey,
      color: 'bg-secondary/15 text-secondary',
    },
    {
      label: 'Career Roadmaps',
      value: publishedRoadmaps,
      total: state.draft.roadmaps.items.length,
      icon: Compass,
      section: 'roadmaps' as CmsSectionKey,
      color: 'bg-accent/15 text-accent',
    },
    {
      label: 'Published Mentors',
      value: publishedMentors,
      total: state.draft.mentorship.mentors.length,
      icon: Users,
      section: 'mentorship' as CmsSectionKey,
      color: 'bg-emerald-100 text-emerald-700',
    },
  ]

  const hasPendingDrafts = Object.values(state.sectionMeta).some((m) => m.hasUnpublishedChanges)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">CMS Dashboard</p>
          <h2 className="mt-1 font-serif text-3xl text-primary">CareerLens Content Overview</h2>
          <p className="mt-1 text-sm text-muted">
            Manage website sections, upload verified media, preview drafts, and publish updates live.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-section-alt"
          >
            <Globe className="h-4 w-4 text-secondary" />
            View Public Site
          </a>
          <button
            type="button"
            disabled={busy}
            onClick={onPublishAll}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-light disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {hasPendingDrafts ? 'Publish All Drafts' : 'Sync & Publish All'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate(stat.section)}
              className="card-premium flex flex-col items-start p-5 text-left hover:-translate-y-0.5"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-bold text-primary">{stat.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{stat.label}</p>
              <p className="mt-0.5 text-xs text-muted">{stat.total} total in draft</p>
            </button>
          )
        })}
      </div>

      {/* Quick Add Shortcuts */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold tracking-wider text-secondary uppercase">Quick Create &amp; Add Features</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {[
            { label: '+ Add Campus Event', section: 'campusImpact' as CmsSectionKey },
            { label: '+ Add Program', section: 'programs' as CmsSectionKey },
            { label: '+ Add Career Roadmap', section: 'roadmaps' as CmsSectionKey },
            { label: '+ Add Mentor Profile', section: 'mentorship' as CmsSectionKey },
            { label: '+ Add Home Feature / Banner', section: 'home' as CmsSectionKey },
            { label: '+ Add Counselling Service', section: 'counselling' as CmsSectionKey },
            { label: '+ Add Team Contact Card', section: 'contact' as CmsSectionKey },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.section)}
              className="rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Section Quick Actions */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-secondary" />
              <h3 className="font-serif text-xl text-primary">Website Sections & Quick Actions</h3>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {SECTION_LABELS.map((sec) => {
              const meta = state.sectionMeta[sec.key]
              return (
                <div
                  key={sec.key}
                  className="flex items-center justify-between rounded-xl border border-border bg-page/60 p-4 transition-colors hover:border-secondary/40"
                >
                  <div className="min-w-0 pr-3">
                    <p className="font-semibold text-primary">{sec.label}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          meta.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {meta.published ? 'Published' : 'Unpublished'}
                      </span>
                      {meta.hasUnpublishedChanges && (
                        <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          Draft pending
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(sec.key)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-sm ring-1 ring-border transition-colors hover:bg-primary hover:text-white"
                  >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-secondary" />
            <h3 className="font-serif text-xl text-primary">Recent Activity</h3>
          </div>

          {state.activity.length === 0 ? (
            <p className="mt-5 text-sm text-muted">No admin updates recorded yet.</p>
          ) : (
            <ul className="mt-5 max-h-[380px] space-y-3 overflow-y-auto pr-1">
              {state.activity.slice(0, 15).map((entry) => (
                <li key={entry.id} className="rounded-xl border border-border/80 bg-page/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-primary/8 px-2 py-0.5 text-[11px] font-semibold text-primary uppercase">
                      {entry.action.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-muted">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-800">{entry.summary}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{entry.actorEmail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
