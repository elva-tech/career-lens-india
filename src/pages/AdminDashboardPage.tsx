import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Globe,
  Home,
  Info,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Phone,
  Users,
  X,
} from 'lucide-react'
import { Logo } from '../components/shared/Logo'
import { CmsOverview } from '../components/admin/CmsOverview'
import { SectionActionBar } from '../components/admin/SectionActionBar'
import { HomeEditor } from '../components/admin/editors/HomeEditor'
import { ProgramsEditor } from '../components/admin/editors/ProgramsEditor'
import { CounsellingEditor } from '../components/admin/editors/CounsellingEditor'
import { RoadmapsEditor } from '../components/admin/editors/RoadmapsEditor'
import { CampusImpactEditor } from '../components/admin/editors/CampusImpactEditor'
import { MentorshipEditor } from '../components/admin/editors/MentorshipEditor'
import { AboutEditor } from '../components/admin/editors/AboutEditor'
import { ContactEditor } from '../components/admin/editors/ContactEditor'
import { useCms } from '../hooks/useCms'
import {
  fetchAdminCmsState,
  fetchAuthStatus,
  logoutAdmin,
  runAdminCmsAction,
  saveAdminSectionDraft,
} from '../lib/cmsApi'
import type { AdminCmsState, CmsDocument, CmsSectionKey } from '../types/cms'

type AdminTab = 'overview' | CmsSectionKey

const NAV_ITEMS: Array<{
  id: AdminTab
  label: string
  icon: ReactNode
  previewHref: string
  title: string
  description: string
}> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />,
    previewHref: '/?preview=draft',
    title: 'Overview',
    description: 'Counts, section status, and recent admin activity.',
  },
  {
    id: 'home',
    label: 'Home',
    icon: <Home className="h-4 w-4" />,
    previewHref: '/?preview=draft',
    title: 'Home Page',
    description: 'Headings, hero content, announcement banner, highlights, workshops, and FAQs.',
  },
  {
    id: 'programs',
    label: 'Programs',
    icon: <Layers className="h-4 w-4" />,
    previewHref: '/?preview=draft#programs',
    title: 'Programs',
    description: 'Create, edit, delete, and publish programs with images and CTA links.',
  },
  {
    id: 'counselling',
    label: 'Counselling',
    icon: <BookOpen className="h-4 w-4" />,
    previewHref: '/counselling?preview=draft',
    title: 'Counselling',
    description: 'Service details, descriptions, images, links, and counselling contact details.',
  },
  {
    id: 'roadmaps',
    label: 'Career Roadmaps',
    icon: <Compass className="h-4 w-4" />,
    previewHref: '/?preview=draft#journey',
    title: 'Career Roadmaps',
    description: 'Create, edit, and remove roadmaps with steps, skills, education, and media.',
  },
  {
    id: 'campusImpact',
    label: 'Campus Impact',
    icon: <CalendarDays className="h-4 w-4" />,
    previewHref: '/campus-impact?preview=draft',
    title: 'Campus Impact',
    description: 'Manage event titles, categories, dates, institutions, locations, photos, and order.',
  },
  {
    id: 'mentorship',
    label: 'Mentorship',
    icon: <Users className="h-4 w-4" />,
    previewHref: '/?preview=draft#mentorship',
    title: 'Mentorship',
    description: 'Manage mentor profiles, expertise, experience, descriptions, photos, and links.',
  },
  {
    id: 'about',
    label: 'About',
    icon: <Info className="h-4 w-4" />,
    previewHref: '/?preview=draft#vision',
    title: 'About & Vision',
    description: 'Edit company introduction, mission, vision, team details, and photographs.',
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: <Phone className="h-4 w-4" />,
    previewHref: '/contact?preview=draft',
    title: 'Contact & Team Profiles',
    description: 'Manage team contact cards, general email, phone, location, Maps link, and hours.',
  },
]

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const { refresh: refreshPublicCms } = useCms()

  const [authUserEmail, setAuthUserEmail] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [state, setState] = useState<AdminCmsState | null>(null)
  const [draftDoc, setDraftDoc] = useState<CmsDocument | null>(null)
  const [dirtySection, setDirtySection] = useState<Record<string, boolean>>({})
  const [showPreview, setShowPreview] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadDashboard = useCallback(async () => {
    try {
      const auth = await fetchAuthStatus()
      if (!auth.authenticated || !auth.user) {
        navigate('/admin/login', { replace: true })
        return
      }
      setAuthUserEmail(auth.user.email)
      const adminState = await fetchAdminCmsState()
      setState(adminState)
      setDraftDoc(adminState.draft)
      setDirtySection({})
    } catch {
      navigate('/admin/login', { replace: true })
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    document.title = 'Admin Dashboard — CareerLens India'
    void loadDashboard()
    return () => {
      document.title = 'CareerLens India — See the career before you choose it'
    }
  }, [loadDashboard])

  const updateSectionDraftLocal = <K extends CmsSectionKey>(section: K, nextValue: CmsDocument[K]) => {
    setDraftDoc((prev) => (prev ? { ...prev, [section]: nextValue } : prev))
    setDirtySection((prev) => ({ ...prev, [section]: true }))
  }

  const handleSaveDraft = async (section: CmsSectionKey) => {
    if (!draftDoc) return
    setBusy(true)
    setNotice(null)
    try {
      const nextState = await saveAdminSectionDraft(section, draftDoc[section])
      setState(nextState)
      setDraftDoc(nextState.draft)
      setDirtySection((prev) => ({ ...prev, [section]: false }))
      setNotice({ type: 'success', text: `Saved draft changes for ${section}.` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save draft.' })
    } finally {
      setBusy(false)
    }
  }

  const handlePublish = async (section: CmsSectionKey) => {
    if (!draftDoc) return
    setBusy(true)
    setNotice(null)
    try {
      if (dirtySection[section]) {
        await saveAdminSectionDraft(section, draftDoc[section])
      }
      const nextState = await runAdminCmsAction('publish', section)
      setState(nextState)
      setDraftDoc(nextState.draft)
      setDirtySection((prev) => ({ ...prev, [section]: false }))
      await refreshPublicCms()
      setNotice({ type: 'success', text: `Published ${section} updates to the live website.` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to publish.' })
    } finally {
      setBusy(false)
    }
  }

  const handleUnpublish = async (section: CmsSectionKey) => {
    setBusy(true)
    setNotice(null)
    try {
      const nextState = await runAdminCmsAction('unpublish', section)
      setState(nextState)
      setDraftDoc(nextState.draft)
      await refreshPublicCms()
      setNotice({ type: 'success', text: `Unpublished custom ${section} changes on the live site.` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to unpublish.' })
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async (section: CmsSectionKey) => {
    setBusy(true)
    setNotice(null)
    try {
      const nextState = await runAdminCmsAction('resetSection', section)
      setState(nextState)
      setDraftDoc(nextState.draft)
      setDirtySection((prev) => ({ ...prev, [section]: false }))
      setNotice({ type: 'success', text: `Reset ${section} draft to default values.` })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to reset section.' })
    } finally {
      setBusy(false)
    }
  }

  const handlePublishAll = async () => {
    if (!draftDoc) return
    setBusy(true)
    setNotice(null)
    try {
      for (const [key, isDirty] of Object.entries(dirtySection)) {
        if (isDirty) {
          const sec = key as CmsSectionKey
          await saveAdminSectionDraft(sec, draftDoc[sec])
        }
      }
      const nextState = await runAdminCmsAction('publishAll')
      setState(nextState)
      setDraftDoc(nextState.draft)
      setDirtySection({})
      await refreshPublicCms()
      setNotice({ type: 'success', text: 'All CMS sections published to the live website.' })
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to publish all sections.' })
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logoutAdmin()
    } finally {
      navigate('/admin/login', { replace: true })
    }
  }

  if (loading || !state || !draftDoc) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-6 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-secondary" />
          <span className="text-sm font-medium text-primary">Loading CareerLens Admin CMS...</span>
        </div>
      </div>
    )
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0]

  return (
    <div className="flex min-h-screen bg-page text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-primary-dark/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Branded Responsive Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <Logo size="compact" showPoweredBy={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-muted hover:bg-section-alt lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-border/70 bg-section-alt/60 px-5 py-3">
          <p className="text-[11px] font-semibold tracking-wider text-secondary uppercase">Admin CMS</p>
          <p className="mt-0.5 truncate text-xs font-medium text-primary">{authUserEmail}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeTab
            const hasDot = item.id !== 'overview' && (dirtySection[item.id] || state.sectionMeta[item.id].hasUnpublishedChanges)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setShowPreview(false)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-700 hover:bg-section-alt hover:text-primary'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {hasDot && (
                  <span
                    className={`h-2 w-2 rounded-full ${active ? 'bg-secondary' : 'bg-accent'}`}
                    title="Unpublished changes"
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-border p-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-section-alt"
          >
            <Globe className="h-3.5 w-3.5 text-secondary" />
            View Live Website
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-primary"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="font-serif text-lg text-primary">{activeNav.label}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
            aria-label="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {notice && (
            <div
              className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <span className="flex items-center gap-2">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {notice.text}
              </span>
              <button type="button" onClick={() => setNotice(null)} className="text-xs underline">
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'overview' ? (
            <CmsOverview
              state={state}
              onNavigate={(sec) => {
                setActiveTab(sec)
                setShowPreview(false)
              }}
              onPublishAll={handlePublishAll}
              busy={busy}
            />
          ) : (
            <>
              <SectionActionBar
                section={activeTab}
                title={activeNav.title}
                description={activeNav.description}
                meta={state.sectionMeta[activeTab]}
                previewHref={activeNav.previewHref}
                showPreview={showPreview}
                onTogglePreview={() => setShowPreview((v) => !v)}
                onSaveDraft={() => handleSaveDraft(activeTab)}
                onPublish={() => handlePublish(activeTab)}
                onUnpublish={() => handleUnpublish(activeTab)}
                onReset={() => handleReset(activeTab)}
                busy={busy}
                dirty={Boolean(dirtySection[activeTab])}
              />

              {activeTab === 'home' && (
                <HomeEditor
                  value={draftDoc.home}
                  onChange={(next) => updateSectionDraftLocal('home', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'programs' && (
                <ProgramsEditor
                  value={draftDoc.programs}
                  onChange={(next) => updateSectionDraftLocal('programs', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'counselling' && (
                <CounsellingEditor
                  value={draftDoc.counselling}
                  onChange={(next) => updateSectionDraftLocal('counselling', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'roadmaps' && (
                <RoadmapsEditor
                  value={draftDoc.roadmaps}
                  onChange={(next) => updateSectionDraftLocal('roadmaps', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'campusImpact' && (
                <CampusImpactEditor
                  value={draftDoc.campusImpact}
                  onChange={(next) => updateSectionDraftLocal('campusImpact', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'mentorship' && (
                <MentorshipEditor
                  value={draftDoc.mentorship}
                  onChange={(next) => updateSectionDraftLocal('mentorship', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'about' && (
                <AboutEditor
                  value={draftDoc.about}
                  onChange={(next) => updateSectionDraftLocal('about', next)}
                  showPreview={showPreview}
                />
              )}
              {activeTab === 'contact' && (
                <ContactEditor
                  value={draftDoc.contact}
                  onChange={(next) => updateSectionDraftLocal('contact', next)}
                  showPreview={showPreview}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
