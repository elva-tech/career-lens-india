import { useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  Building2,
  ChevronDown,
  GitBranch,
  Map,
  MessageCircle,
  Mic,
  Presentation,
  UserCheck,
  Calendar,
  Monitor,
  GraduationCap,
  Briefcase,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { CampusImpactSection } from '../components/campus-impact/CampusImpactSection'
import { HeroVisual } from '../components/shared/HeroVisual'
import { FadeIn, StaggerContainer, StaggerItem } from '../components/shared/FadeIn'
import { Section, SectionHeader } from '../components/shared/Section'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { WhatsAppFloat } from '../components/layout/WhatsAppFloat'
import { useConsultation } from '../context/ConsultationContext'
import { useCms } from '../hooks/useCms'

const programIcons: Record<string, ReactNode> = {
  chart: <BarChart3 className="h-6 w-6" />,
  building: <Building2 className="h-6 w-6" />,
  'git-branch': <GitBranch className="h-6 w-6" />,
  map: <Map className="h-6 w-6" />,
  'user-check': <UserCheck className="h-6 w-6" />,
  message: <MessageCircle className="h-6 w-6" />,
  presentation: <Presentation className="h-6 w-6" />,
  mic: <Mic className="h-6 w-6" />,
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-border">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-5 text-left">
        <span className="pr-4 font-medium text-primary">{question}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm leading-relaxed text-muted">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ConsultCTA({ label = 'Book Free Career Consultation', className = '' }: { label?: string; className?: string }) {
  const { open } = useConsultation()
  return (
    <button onClick={open} className={`btn-cta ${className}`}>
      {label}
      <ArrowRight className="h-4 w-4" />
    </button>
  )
}

function SmartLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  if (href.startsWith('/') && !href.startsWith('/#')) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={className}
    >
      {children}
    </a>
  )
}

export function HomePage() {
  const { open: openConsultation } = useConsultation()
  const { content, isDraftPreview } = useCms()

  const home = content.home
  const programs = content.programs
  const roadmaps = content.roadmaps
  const mentorship = content.mentorship
  const about = content.about

  const publishedPrograms = [...programs.items]
    .filter((p) => p.status === 'published')
    .sort((a, b) => a.order - b.order)

  const publishedRoadmaps = [...roadmaps.items]
    .filter((r) => r.status === 'published')
    .sort((a, b) => a.order - b.order)

  const publishedMentors = [...mentorship.mentors]
    .filter((m) => m.status === 'published')
    .sort((a, b) => a.order - b.order)

  const publishedTeam = about.team.filter((t) => t.status === 'published')
  const publishedCustomFeatures = home.customFeatures.filter((f) => f.status === 'published')

  return (
    <div className="bg-page">
      <Navbar />
      <WhatsAppFloat />

      {isDraftPreview && (
        <div className="fixed top-24 right-4 z-50 rounded-full border border-amber-300 bg-amber-100 px-3.5 py-1.5 text-xs font-semibold text-amber-900 shadow-md">
          Draft Preview Mode
        </div>
      )}

      {/* Hero */}
      <section id="home" className="hero-premium relative overflow-hidden pt-nav-offset pb-24 lg:pb-32">
        <div className="hero-mesh-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute top-0 right-0 h-[32rem] w-[32rem] rounded-full bg-secondary/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-accent/8 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          {home.banner.enabled && home.banner.text && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm text-white backdrop-blur-sm">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-secondary" />
                {home.banner.text}
              </span>
              {home.banner.linkLabel && (
                <SmartLink
                  href={home.banner.linkHref || '/contact'}
                  className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
                >
                  {home.banner.linkLabel} <ArrowRight className="h-3.5 w-3.5" />
                </SmartLink>
              )}
            </div>
          )}

          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <FadeIn>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-white/85 uppercase backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                {home.badge}
              </span>
              <h1 className="mt-7 font-serif text-4xl leading-[1.08] tracking-tight text-white md:text-5xl lg:text-[3.5rem]">
                {home.heroTitle}
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">{home.heroSubtitle}</p>
              <div className="mt-9 flex flex-wrap gap-4">
                <SmartLink
                  href={home.heroPrimaryCtaHref || '#programs'}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {home.heroPrimaryCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </SmartLink>
                <button
                  onClick={openConsultation}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  {home.heroSecondaryCtaLabel}
                </button>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <HeroVisual />
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Problems */}
      <Section variant="page" divider>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn className="text-center">
            <SectionHeader title={home.problemsTitle} description={home.problemsSubtitle} align="center" />
          </FadeIn>
          <StaggerContainer className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.problems.map((problem) => (
              <StaggerItem key={problem}>
                <div className="card-premium group p-7 hover:-translate-y-1">
                  <div className="mb-4 h-1 w-8 rounded-full bg-gradient-to-r from-accent to-accent/60 transition-all group-hover:w-12" />
                  <p className="text-base font-medium text-slate-700">&ldquo;{problem}&rdquo;</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
          <FadeIn className="mt-16 text-center">
            <div className="inline-flex items-center gap-4 rounded-2xl border border-border bg-card px-8 py-5 shadow-sm">
              <div className="h-10 w-1 rounded-full bg-gradient-to-b from-secondary to-primary" />
              <p className="text-lg font-medium text-primary">{home.problemsConclusion}</p>
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* How We Help + Mentorship */}
      <Section id="help" variant="alt">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title={home.howWeHelpTitle} description={home.howWeHelpSubtitle} />
          </FadeIn>
          <StaggerContainer className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.studentStages.map((stage) => (
              <StaggerItem key={stage.id}>
                <div className="card-premium group flex h-full flex-col p-7 hover:-translate-y-1">
                  <h3 className="text-lg font-semibold text-primary">{stage.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{stage.description}</p>
                  <button
                    onClick={openConsultation}
                    className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-secondary opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    Learn more <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {publishedMentors.length > 0 && (
            <div id="mentorship" className="mt-20 border-t border-border pt-16">
              <FadeIn>
                <SectionHeader
                  eyebrow="Mentorship"
                  title={mentorship.title}
                  description={mentorship.subtitle}
                />
              </FadeIn>
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {publishedMentors.map((mentor) => (
                  <FadeIn key={mentor.id}>
                    <div className="card-premium flex h-full flex-col gap-5 p-6 sm:flex-row sm:items-start">
                      {mentor.image ? (
                        <img
                          src={mentor.image}
                          alt={mentor.name}
                          className="h-20 w-20 shrink-0 rounded-2xl border border-border object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-bold text-primary">
                          {mentor.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-xl text-primary">{mentor.name}</h3>
                        <p className="text-xs font-semibold text-secondary">{mentor.role}</p>
                        {mentor.experience && (
                          <p className="mt-1 text-xs text-muted">{mentor.experience}</p>
                        )}
                        {mentor.description && (
                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{mentor.description}</p>
                        )}
                        {mentor.expertise.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {mentor.expertise.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full border border-border bg-page px-2.5 py-0.5 text-[11px] font-medium text-muted"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                        {mentor.linkHref && (
                          <SmartLink
                            href={mentor.linkHref}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
                          >
                            {mentor.linkLabel || 'Connect'} <ArrowRight className="h-3.5 w-3.5" />
                          </SmartLink>
                        )}
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Programs */}
      <Section id="programs" variant="page" divider>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn className="text-center">
            <SectionHeader title={programs.title} description={programs.subtitle} align="center" />
          </FadeIn>
          <StaggerContainer className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {publishedPrograms.map((program) => (
              <StaggerItem key={program.id}>
                <div className="card-premium group flex h-full flex-col p-6 text-center hover:-translate-y-1">
                  {program.image ? (
                    <img
                      src={program.image}
                      alt={program.title}
                      className="mx-auto mb-3 h-28 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/8 to-secondary/10 text-primary transition-colors group-hover:from-secondary/15 group-hover:text-secondary">
                      {programIcons[program.icon] ?? <BarChart3 className="h-6 w-6" />}
                    </div>
                  )}
                  <h3 className="mt-4 text-sm font-semibold text-slate-800">{program.title}</h3>
                  {program.description && (
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{program.description}</p>
                  )}
                  {program.linkHref && (
                    <SmartLink
                      href={program.linkHref}
                      className="mt-4 inline-flex items-center justify-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
                    >
                      {program.linkLabel || 'Learn more'} <ArrowRight className="h-3 w-3" />
                    </SmartLink>
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
          <FadeIn className="mt-12 text-center">
            <ConsultCTA label={programs.ctaLabel} />
          </FadeIn>
        </div>
      </Section>

      {/* Career Journey & Roadmaps */}
      <section id="journey" className="bg-section-dark relative overflow-hidden py-24 lg:py-32">
        <div className="hero-mesh-grid pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn className="text-center">
            <SectionHeader title={roadmaps.title} description={roadmaps.subtitle} align="center" dark />
          </FadeIn>
          <div className="mt-16 flex flex-wrap items-center justify-center gap-2 md:gap-0">
            {roadmaps.journeySteps.map((step, i) => (
              <FadeIn key={`${step}-${i}`} delay={i * 0.05} className="flex items-center">
                <div className="group relative">
                  <div className="card-glass rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-all group-hover:bg-white/15 md:px-5">
                    {step}
                  </div>
                  {i > 0 && i < 5 && (
                    <div className="absolute -top-6 left-1/2 hidden -translate-x-1/2 text-[10px] font-semibold text-secondary md:block">
                      CareerLens
                    </div>
                  )}
                </div>
                {i < roadmaps.journeySteps.length - 1 && (
                  <div className="mx-1 hidden text-white/25 md:mx-2 md:block">↓</div>
                )}
              </FadeIn>
            ))}
          </div>

          {publishedRoadmaps.length > 0 && (
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {publishedRoadmaps.map((rm) => (
                <FadeIn key={rm.id}>
                  <div className="card-glass flex h-full flex-col p-6 text-white">
                    {rm.mediaUrl && (
                      <img
                        src={rm.mediaUrl}
                        alt={rm.title}
                        className="mb-4 h-36 w-full rounded-xl object-cover"
                      />
                    )}
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary/20 px-3 py-1 text-[11px] font-semibold text-secondary uppercase">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {rm.stage}
                    </span>
                    <h3 className="mt-3 font-serif text-xl">{rm.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/70">{rm.summary}</p>
                    {rm.steps.length > 0 && (
                      <ul className="mt-4 space-y-1.5 text-xs text-white/80">
                        {rm.steps.slice(0, 4).map((s) => (
                          <li key={s} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {rm.education && (
                      <p className="mt-4 text-[11px] text-white/65">
                        <strong className="text-white/90">Education:</strong> {rm.education}
                      </p>
                    )}
                    {rm.opportunities.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {rm.opportunities.slice(0, 3).map((opp) => (
                          <span
                            key={opp}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] text-white/85"
                          >
                            <Briefcase className="h-2.5 w-2.5 text-secondary" />
                            {opp}
                          </span>
                        ))}
                      </div>
                    )}
                    {rm.linkHref && (
                      <SmartLink
                        href={rm.linkHref}
                        className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                      >
                        {rm.linkLabel || 'Explore Roadmap'} <ArrowRight className="h-3.5 w-3.5" />
                      </SmartLink>
                    )}
                  </div>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose */}
      <Section variant="alt">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn className="text-center">
            <SectionHeader title={home.highlightsTitle} align="center" />
          </FadeIn>
          <StaggerContainer className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {home.highlights.map((item) => (
              <StaggerItem key={item.id}>
                <div className="card-premium h-full p-6 hover:-translate-y-0.5">
                  <div className="mb-3 h-1 w-6 rounded-full bg-secondary/60" />
                  <h3 className="font-semibold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted">{item.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </Section>

      {/* Admin-Added Custom Features & Initiatives */}
      {publishedCustomFeatures.length > 0 && (
        <Section id="features" variant="page" divider>
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <FadeIn className="text-center">
              <SectionHeader
                eyebrow="New Initiatives"
                title={home.customFeaturesTitle}
                description={home.customFeaturesSubtitle}
                align="center"
              />
            </FadeIn>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publishedCustomFeatures.map((feat) => (
                <FadeIn key={feat.id}>
                  <div className="card-premium flex h-full flex-col overflow-hidden p-6 hover:-translate-y-1">
                    {feat.image && (
                      <img
                        src={feat.image}
                        alt={feat.title}
                        className="mb-4 h-44 w-full rounded-xl object-cover"
                      />
                    )}
                    {feat.badge && (
                      <span className="inline-flex w-fit rounded-full bg-secondary/12 px-3 py-1 text-[11px] font-semibold text-secondary uppercase">
                        {feat.badge}
                      </span>
                    )}
                    <h3 className="mt-3 font-serif text-xl text-primary">{feat.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{feat.description}</p>
                    {feat.linkHref && (
                      <SmartLink
                        href={feat.linkHref}
                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
                      >
                        {feat.linkLabel || 'Explore'} <ArrowRight className="h-3.5 w-3.5" />
                      </SmartLink>
                    )}
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* Campus Impact + CTA */}
      <CampusImpactSection limit={3} />

      {/* Workshops */}
      <Section id="workshops" variant="page" divider>
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title={home.workshopsTitle} description={home.workshopsSubtitle} />
          </FadeIn>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {home.workshops.map((workshop, i) => (
              <FadeIn key={workshop.id} delay={i * 0.1}>
                <div className="card-premium p-6 hover:-translate-y-1">
                  <h3 className="font-semibold text-primary">{workshop.technology}</h3>
                  <div className="mt-4 space-y-2 text-sm text-muted">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-secondary" />
                      {workshop.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4 text-secondary" />
                      {workshop.mode}
                    </div>
                  </div>
                  <SmartLink
                    href={workshop.ctaHref || '/contact'}
                    className="mt-6 block w-full rounded-xl border border-primary/15 py-2.5 text-center text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white"
                  >
                    {workshop.ctaLabel || 'Register'}
                  </SmartLink>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </Section>

      {/* About & Vision */}
      <Section id="vision" variant="alt">
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-8">
          <FadeIn>
            <SectionHeader title={about.title} align="center" />
            <blockquote className="mt-8 font-serif text-2xl leading-relaxed text-slate-700 md:text-3xl">
              &ldquo;{about.visionQuote}&rdquo;
            </blockquote>
            {about.introduction && (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted">{about.introduction}</p>
            )}
            {about.mission && (
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{about.mission}</p>
            )}
            {about.heroImage && (
              <img
                src={about.heroImage}
                alt={about.title}
                className="mx-auto mt-8 max-h-80 w-full max-w-2xl rounded-2xl border border-border object-cover shadow-md"
              />
            )}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {about.badges.map((badge, idx) => (
                <span
                  key={badge}
                  className={`rounded-full border px-5 py-2 text-sm font-medium ${
                    idx % 2 === 0
                      ? 'border-secondary/20 bg-secondary/10 text-secondary'
                      : 'border-primary/15 bg-primary/5 text-primary'
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
            {publishedTeam.length > 0 && (
              <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">
                {publishedTeam.map((tm) => (
                  <div key={tm.id} className="card-premium flex items-center gap-4 p-4">
                    {tm.image && (
                      <img
                        src={tm.image}
                        alt={tm.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover object-top"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-primary">{tm.name}</p>
                      <p className="text-xs font-medium text-secondary">{tm.role}</p>
                      {tm.bio && <p className="mt-1 text-xs text-muted">{tm.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-10">
              <ConsultCTA />
            </div>
          </FadeIn>
        </div>
      </Section>

      {/* FAQ */}
      <Section variant="page" divider>
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <FadeIn className="text-center">
            <SectionHeader title={home.faqsTitle} align="center" />
          </FadeIn>
          <FadeIn className="card-premium mt-12 px-6 md:px-8">
            {home.faqs.map((faq) => (
              <FAQItem key={faq.id} question={faq.question} answer={faq.answer} />
            ))}
          </FadeIn>
          <FadeIn className="mt-10 text-center">
            <p className="text-sm text-muted">Still have questions?</p>
            <Link to="/contact" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-primary">
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>
        </div>
      </Section>

      <Footer />
    </div>
  )
}
