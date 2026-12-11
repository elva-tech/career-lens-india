import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { WhatsAppFloat } from '../components/layout/WhatsAppFloat'
import { FadeIn } from '../components/shared/FadeIn'
import { PreferenceBuilder } from '../components/counselling/PreferenceBuilder'
import { FeaturedResources } from '../components/counselling/FeaturedResources'
import { BranchPrioritySection } from '../components/counselling/BranchPrioritySection'
import { BranchRulesSection } from '../components/counselling/BranchRulesSection'
import { CollegePreferenceSection } from '../components/counselling/CollegePreferenceSection'
import { OptionStrategySection } from '../components/counselling/OptionStrategySection'
import { RankGuideSection } from '../components/counselling/RankGuideSection'
import { QuickRecapSection } from '../components/counselling/QuickRecapSection'
import { DownloadGuideSection, KeaResourcesSection, DisclaimerSection } from '../components/counselling/DownloadGuideSection'
import { useConsultation } from '../context/ConsultationContext'
import { useCms } from '../hooks/useCms'
import { toTelHref } from '../data/contact'

export function CounsellingPage() {
  const { open: openConsultation } = useConsultation()
  const { content } = useCms()
  const counselling = content.counselling

  useEffect(() => {
    document.title = `${counselling.title} — CareerLens India`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) {
      meta.setAttribute(
        'content',
        'KCET counselling guide by CareerLens India — branch priority, college preference, option entry strategy and rank-wise recommendations for engineering admissions.',
      )
    }
    return () => {
      document.title = 'CareerLens India — See the career before you choose it'
    }
  }, [counselling.title])

  return (
    <div className="bg-page">
      <Navbar />
      <WhatsAppFloat />

      {/* Hero */}
      <section className="hero-premium relative overflow-hidden pt-nav-offset pb-20 lg:pb-28">
        <div className="hero-mesh-grid pointer-events-none absolute inset-0" />
        {counselling.heroImage && (
          <img
            src={counselling.heroImage}
            alt={counselling.title}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
          />
        )}
        <div className="pointer-events-none absolute top-0 right-0 h-96 w-96 rounded-full bg-secondary/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn className="max-w-3xl">
            <p className="text-xs font-semibold tracking-widest text-secondary uppercase">{counselling.eyebrow}</p>
            <h1 className="mt-4 font-serif text-4xl tracking-tight text-white md:text-5xl lg:text-6xl">
              {counselling.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">
              {counselling.subtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href={counselling.primaryCtaHref}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
              >
                {counselling.primaryCtaLabel}
                <ArrowDown className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={openConsultation}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                {counselling.secondaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </FadeIn>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-14 grid gap-4 sm:grid-cols-3"
          >
            {counselling.stats.map((stat) => (
              <div key={stat.label} className="card-glass px-5 py-4 text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-white/60">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <PreferenceBuilder />
      <FeaturedResources />
      <BranchPrioritySection />
      <BranchRulesSection />
      <CollegePreferenceSection />
      <OptionStrategySection />
      <RankGuideSection />
      <QuickRecapSection />
      <DownloadGuideSection />

      {/* Direct Counselling Desk Contact */}
      <section className="bg-section-alt pt-4 pb-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-white p-6 shadow-sm md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-secondary uppercase">Counselling Helpdesk</p>
              <p className="mt-1 text-sm text-muted">{counselling.contactNote}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={toTelHref(counselling.contactPhone)}
                className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                {counselling.contactPhone}
              </a>
              <a
                href={counselling.contactWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:brightness-105"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={`mailto:${counselling.contactEmail}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-section-alt"
              >
                <Mail className="h-3.5 w-3.5 text-secondary" />
                {counselling.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </section>

      <KeaResourcesSection />
      <DisclaimerSection />

      <Footer />
    </div>
  )
}
