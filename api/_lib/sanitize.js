function stripControlChars(str) {
  let out = ''
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i)
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += str[i]
    }
  }
  return out
}

export function cleanText(value, maxLength = 2000, fallback = '') {
  if (typeof value !== 'string') return fallback
  const cleaned = stripControlChars(value).trim()
  return cleaned.length > maxLength ? cleaned.slice(0, maxLength) : cleaned
}

export function cleanStatus(value, fallback = 'published') {
  return value === 'draft' || value === 'published' ? value : fallback
}

export function cleanUrl(value, fallback = '', options = {}) {
  const {
    allowEmpty = true,
    allowRelative = true,
    allowHash = true,
    allowMailtoTel = true,
  } = options

  if (typeof value !== 'string') return fallback
  const trimmed = stripControlChars(value).trim()
  if (!trimmed) return allowEmpty ? '' : fallback

  if (allowHash && trimmed.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]*$/.test(trimmed) ? trimmed : fallback
  }

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 500)
  }

  try {
    const parsed = new URL(trimmed)
    const allowedProtocols = ['http:', 'https:']
    if (allowMailtoTel) {
      allowedProtocols.push('mailto:', 'tel:')
    }
    if (!allowedProtocols.includes(parsed.protocol)) {
      return fallback
    }
    return trimmed.slice(0, 1000)
  } catch {
    return fallback
  }
}

export function cleanStringArray(arr, maxItems = 30, maxLen = 300) {
  if (!Array.isArray(arr)) return []
  return arr
    .map((item) => cleanText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems)
}

export function cleanId(value, prefix = 'item') {
  const raw = cleanText(value, 80).replace(/[^a-zA-Z0-9_-]/g, '-')
  return raw || `${prefix}-${Date.now()}`
}

const VALID_EVENT_TYPES = new Set([
  'Guest Lecture',
  'Industrial Workshop',
  'Technology Session',
  'Career Guidance',
  'Placement Preparation',
  'Faculty Development',
])

export function sanitizeSectionData(sectionKey, input, fallback) {
  if (!input || typeof input !== 'object') return fallback

  switch (sectionKey) {
    case 'home': {
      const banner = input.banner && typeof input.banner === 'object' ? input.banner : {}
      return {
        badge: cleanText(input.badge, 100, fallback.badge),
        heroTitle: cleanText(input.heroTitle, 200, fallback.heroTitle),
        heroSubtitle: cleanText(input.heroSubtitle, 600, fallback.heroSubtitle),
        heroPrimaryCtaLabel: cleanText(input.heroPrimaryCtaLabel, 80, fallback.heroPrimaryCtaLabel),
        heroPrimaryCtaHref: cleanUrl(input.heroPrimaryCtaHref, fallback.heroPrimaryCtaHref),
        heroSecondaryCtaLabel: cleanText(input.heroSecondaryCtaLabel, 80, fallback.heroSecondaryCtaLabel),
        banner: {
          enabled: Boolean(banner.enabled),
          text: cleanText(banner.text, 240, fallback.banner.text),
          linkLabel: cleanText(banner.linkLabel, 60, fallback.banner.linkLabel),
          linkHref: cleanUrl(banner.linkHref, fallback.banner.linkHref),
        },
        problemsTitle: cleanText(input.problemsTitle, 120, fallback.problemsTitle),
        problemsSubtitle: cleanText(input.problemsSubtitle, 240, fallback.problemsSubtitle),
        problems: Array.isArray(input.problems) ? cleanStringArray(input.problems, 12, 200) : fallback.problems,
        problemsConclusion: cleanText(input.problemsConclusion, 200, fallback.problemsConclusion),
        howWeHelpTitle: cleanText(input.howWeHelpTitle, 120, fallback.howWeHelpTitle),
        howWeHelpSubtitle: cleanText(input.howWeHelpSubtitle, 240, fallback.howWeHelpSubtitle),
        studentStages: Array.isArray(input.studentStages)
          ? input.studentStages.slice(0, 12).map((s, i) => ({
              id: cleanId(s?.id, `stage-${i + 1}`),
              title: cleanText(s?.title, 100, 'Stage'),
              description: cleanText(s?.description, 240),
              icon: cleanText(s?.icon, 40, 'graduation'),
            }))
          : fallback.studentStages,
        highlightsTitle: cleanText(input.highlightsTitle, 120, fallback.highlightsTitle),
        highlights: Array.isArray(input.highlights)
          ? input.highlights.slice(0, 16).map((h, i) => ({
              id: cleanId(h?.id, `why-${i + 1}`),
              title: cleanText(h?.title, 100, 'Highlight'),
              description: cleanText(h?.description, 240),
            }))
          : fallback.highlights,
        customFeaturesTitle: cleanText(input.customFeaturesTitle, 140, fallback.customFeaturesTitle),
        customFeaturesSubtitle: cleanText(input.customFeaturesSubtitle, 300, fallback.customFeaturesSubtitle),
        customFeatures: Array.isArray(input.customFeatures)
          ? input.customFeatures.slice(0, 20).map((cf, i) => ({
              id: cleanId(cf?.id, `feat-${i + 1}`),
              badge: cleanText(cf?.badge, 60, 'New Feature'),
              title: cleanText(cf?.title, 120, 'Feature'),
              description: cleanText(cf?.description, 500),
              image: cleanUrl(cf?.image, ''),
              linkLabel: cleanText(cf?.linkLabel, 60, 'Explore'),
              linkHref: cleanUrl(cf?.linkHref, '/contact'),
              status: cleanStatus(cf?.status, 'published'),
            }))
          : fallback.customFeatures,
        workshopsTitle: cleanText(input.workshopsTitle, 120, fallback.workshopsTitle),
        workshopsSubtitle: cleanText(input.workshopsSubtitle, 240, fallback.workshopsSubtitle),
        workshops: Array.isArray(input.workshops)
          ? input.workshops.slice(0, 12).map((w, i) => ({
              id: cleanId(w?.id, `ws-${i + 1}`),
              technology: cleanText(w?.technology, 140, 'Workshop'),
              date: cleanText(w?.date, 80, 'TBA'),
              mode: cleanText(w?.mode, 80, 'Online / Offline'),
              ctaLabel: cleanText(w?.ctaLabel, 50, 'Register'),
              ctaHref: cleanUrl(w?.ctaHref, '/contact'),
            }))
          : fallback.workshops,
        faqsTitle: cleanText(input.faqsTitle, 120, fallback.faqsTitle),
        faqs: Array.isArray(input.faqs)
          ? input.faqs.slice(0, 20).map((f, i) => ({
              id: cleanId(f?.id, `faq-${i + 1}`),
              question: cleanText(f?.question, 200, 'Question'),
              answer: cleanText(f?.answer, 1000),
            }))
          : fallback.faqs,
      }
    }

    case 'programs': {
      return {
        title: cleanText(input.title, 120, fallback.title),
        subtitle: cleanText(input.subtitle, 300, fallback.subtitle),
        ctaLabel: cleanText(input.ctaLabel, 80, fallback.ctaLabel),
        items: Array.isArray(input.items)
          ? input.items.slice(0, 30).map((item, idx) => ({
              id: cleanId(item?.id, `prog-${idx + 1}`),
              title: cleanText(item?.title, 120, 'Untitled Program'),
              category: cleanText(item?.category, 80, 'General'),
              description: cleanText(item?.description, 600),
              icon: cleanText(item?.icon, 40, 'chart'),
              image: cleanUrl(item?.image, ''),
              linkLabel: cleanText(item?.linkLabel, 60, 'Learn More'),
              linkHref: cleanUrl(item?.linkHref, '/contact'),
              status: cleanStatus(item?.status, 'published'),
              order: Number.isFinite(Number(item?.order)) ? Number(item.order) : idx + 1,
            }))
          : fallback.items,
      }
    }

    case 'counselling': {
      return {
        eyebrow: cleanText(input.eyebrow, 80, fallback.eyebrow),
        title: cleanText(input.title, 140, fallback.title),
        subtitle: cleanText(input.subtitle, 400, fallback.subtitle),
        heroImage: cleanUrl(input.heroImage, ''),
        primaryCtaLabel: cleanText(input.primaryCtaLabel, 60, fallback.primaryCtaLabel),
        primaryCtaHref: cleanUrl(input.primaryCtaHref, fallback.primaryCtaHref),
        secondaryCtaLabel: cleanText(input.secondaryCtaLabel, 60, fallback.secondaryCtaLabel),
        stats: Array.isArray(input.stats)
          ? input.stats.slice(0, 6).map((st) => ({
              value: cleanText(st?.value, 30, '0'),
              label: cleanText(st?.label, 80, ''),
            }))
          : fallback.stats,
        servicesTitle: cleanText(input.servicesTitle, 140, fallback.servicesTitle),
        servicesSubtitle: cleanText(input.servicesSubtitle, 300, fallback.servicesSubtitle),
        services: Array.isArray(input.services)
          ? input.services.slice(0, 20).map((srv, idx) => ({
              id: cleanId(srv?.id, `srv-${idx + 1}`),
              title: cleanText(srv?.title, 120, 'Service'),
              description: cleanText(srv?.description, 500),
              image: cleanUrl(srv?.image, ''),
              linkLabel: cleanText(srv?.linkLabel, 60, 'Learn More'),
              linkHref: cleanUrl(srv?.linkHref, '#preference-builder'),
              icon: cleanText(srv?.icon, 40, 'list-checks'),
              status: cleanStatus(srv?.status, 'published'),
            }))
          : fallback.services,
        contactPhone: cleanText(input.contactPhone, 40, fallback.contactPhone),
        contactWhatsapp: cleanUrl(input.contactWhatsapp, fallback.contactWhatsapp),
        contactEmail: cleanText(input.contactEmail, 120, fallback.contactEmail),
        contactNote: cleanText(input.contactNote, 300, fallback.contactNote),
        guideTitle: cleanText(input.guideTitle, 140, fallback.guideTitle),
        guideDescription: cleanText(input.guideDescription, 400, fallback.guideDescription),
        keaPortalLink: cleanUrl(input.keaPortalLink, fallback.keaPortalLink),
        keaDescription: cleanText(input.keaDescription, 500, fallback.keaDescription),
      }
    }

    case 'roadmaps': {
      return {
        title: cleanText(input.title, 120, fallback.title),
        subtitle: cleanText(input.subtitle, 300, fallback.subtitle),
        journeySteps: Array.isArray(input.journeySteps)
          ? cleanStringArray(input.journeySteps, 20, 60)
          : fallback.journeySteps,
        items: Array.isArray(input.items)
          ? input.items.slice(0, 25).map((rm, idx) => ({
              id: cleanId(rm?.id, `rm-${idx + 1}`),
              title: cleanText(rm?.title, 140, 'Career Roadmap'),
              stage: cleanText(rm?.stage, 100, 'Students'),
              summary: cleanText(rm?.summary, 500),
              steps: cleanStringArray(rm?.steps, 20, 200),
              skills: cleanStringArray(rm?.skills, 20, 80),
              education: cleanText(rm?.education, 200),
              opportunities: cleanStringArray(rm?.opportunities, 15, 100),
              mediaUrl: cleanUrl(rm?.mediaUrl, ''),
              linkLabel: cleanText(rm?.linkLabel, 60, 'Explore'),
              linkHref: cleanUrl(rm?.linkHref, '/contact'),
              status: cleanStatus(rm?.status, 'published'),
              order: Number.isFinite(Number(rm?.order)) ? Number(rm.order) : idx + 1,
            }))
          : fallback.items,
      }
    }

    case 'campusImpact': {
      return {
        title: cleanText(input.title, 140, fallback.title),
        subtitle: cleanText(input.subtitle, 500, fallback.subtitle),
        partnerTitle: cleanText(input.partnerTitle, 140, fallback.partnerTitle),
        partnerSubtitle: cleanText(input.partnerSubtitle, 500, fallback.partnerSubtitle),
        partnerFeatures: Array.isArray(input.partnerFeatures)
          ? cleanStringArray(input.partnerFeatures, 16, 120)
          : fallback.partnerFeatures,
        collaborationsTitle: cleanText(input.collaborationsTitle, 140, fallback.collaborationsTitle),
        collaborationsDescription: cleanText(
          input.collaborationsDescription,
          600,
          fallback.collaborationsDescription,
        ),
        collaborationsAreas: Array.isArray(input.collaborationsAreas)
          ? cleanStringArray(input.collaborationsAreas, 16, 160)
          : fallback.collaborationsAreas,
        events: Array.isArray(input.events)
          ? input.events.slice(0, 50).map((evt, idx) => ({
              id: cleanId(evt?.id, `evt-${idx + 1}`),
              slug: cleanId(evt?.slug || evt?.topic, `event-${idx + 1}`).toLowerCase(),
              eventType: VALID_EVENT_TYPES.has(evt?.eventType) ? evt.eventType : 'Industrial Workshop',
              topic: cleanText(evt?.topic, 160, 'Campus Event'),
              institution: cleanText(evt?.institution, 160, 'Partner Institution'),
              location: cleanText(evt?.location, 120, 'Karnataka'),
              description: cleanText(evt?.description, 1500),
              tags: cleanStringArray(evt?.tags, 15, 50),
              images: Array.isArray(evt?.images)
                ? evt.images
                    .map((img) => ({
                      src: cleanUrl(img?.src, ''),
                      alt: cleanText(img?.alt, 300, 'Campus session image'),
                    }))
                    .filter((img) => Boolean(img.src))
                    .slice(0, 15)
                : [],
              date: cleanText(evt?.date, 80) || undefined,
              featured: evt?.featured !== false,
              order: Number.isFinite(Number(evt?.order)) ? Number(evt.order) : idx + 1,
              status: cleanStatus(evt?.status, 'published'),
            }))
          : fallback.events,
      }
    }

    case 'mentorship': {
      return {
        title: cleanText(input.title, 120, fallback.title),
        subtitle: cleanText(input.subtitle, 300, fallback.subtitle),
        mentors: Array.isArray(input.mentors)
          ? input.mentors.slice(0, 30).map((m, idx) => ({
              id: cleanId(m?.id, `mentor-${idx + 1}`),
              name: cleanText(m?.name, 100, 'Mentor'),
              role: cleanText(m?.role, 120, 'Industry Mentor'),
              expertise: cleanStringArray(m?.expertise, 12, 60),
              experience: cleanText(m?.experience, 160),
              description: cleanText(m?.description, 600),
              image: cleanUrl(m?.image, ''),
              linkLabel: cleanText(m?.linkLabel, 60, 'Connect'),
              linkHref: cleanUrl(m?.linkHref, '/contact'),
              status: cleanStatus(m?.status, 'published'),
              order: Number.isFinite(Number(m?.order)) ? Number(m.order) : idx + 1,
            }))
          : fallback.mentors,
      }
    }

    case 'about': {
      return {
        title: cleanText(input.title, 120, fallback.title),
        introduction: cleanText(input.introduction, 1000, fallback.introduction),
        mission: cleanText(input.mission, 1000, fallback.mission),
        visionQuote: cleanText(input.visionQuote, 500, fallback.visionQuote),
        badges: Array.isArray(input.badges) ? cleanStringArray(input.badges, 8, 80) : fallback.badges,
        heroImage: cleanUrl(input.heroImage, ''),
        team: Array.isArray(input.team)
          ? input.team.slice(0, 20).map((tm, idx) => ({
              id: cleanId(tm?.id, `team-${idx + 1}`),
              name: cleanText(tm?.name, 100, 'Team Member'),
              role: cleanText(tm?.role, 120),
              bio: cleanText(tm?.bio, 400),
              image: cleanUrl(tm?.image, ''),
              status: cleanStatus(tm?.status, 'published'),
            }))
          : fallback.team,
      }
    }

    case 'contact': {
      const gen = input.general && typeof input.general === 'object' ? input.general : {}
      const rawPhone = cleanText(gen.phone, 30, fallback.general.phone).replace(/[^\d+]/g, '')
      const phoneDisplay = cleanText(gen.phoneDisplay, 40, fallback.general.phoneDisplay)
      return {
        heroEyebrow: cleanText(input.heroEyebrow, 60, fallback.heroEyebrow),
        heroTitle: cleanText(input.heroTitle, 140, fallback.heroTitle),
        heroSubtitle: cleanText(input.heroSubtitle, 300, fallback.heroSubtitle),
        heroDescription: cleanText(input.heroDescription, 400, fallback.heroDescription),
        teamSectionTitle: cleanText(input.teamSectionTitle, 120, fallback.teamSectionTitle),
        teamSectionSubtitle: cleanText(input.teamSectionSubtitle, 240, fallback.teamSectionSubtitle),
        generalSectionTitle: cleanText(input.generalSectionTitle, 120, fallback.generalSectionTitle),
        generalSectionSubtitle: cleanText(input.generalSectionSubtitle, 240, fallback.generalSectionSubtitle),
        profiles: Array.isArray(input.profiles)
          ? input.profiles.slice(0, 12).map((p, idx) => {
              const pDisplay = cleanText(p?.phoneDisplay || p?.phone, 40, '+91 00000 00000')
              const digits = pDisplay.replace(/\D/g, '')
              const defaultWa = digits ? `https://wa.me/${digits.startsWith('91') ? digits : `91${digits}`}` : ''
              return {
                id: cleanId(p?.id, `profile-${idx + 1}`),
                name: cleanText(p?.name, 80, 'Team Member'),
                role: cleanText(p?.role, 100, 'Career Advisor'),
                phone: cleanText(p?.phone || pDisplay, 40, pDisplay),
                phoneDisplay: pDisplay,
                whatsappUrl: cleanUrl(p?.whatsappUrl, defaultWa),
                image: cleanUrl(p?.image, ''),
                status: cleanStatus(p?.status, 'published'),
                order: Number.isFinite(Number(p?.order)) ? Number(p.order) : idx + 1,
              }
            })
          : fallback.profiles,
        general: {
          phone: rawPhone || fallback.general.phone,
          phoneDisplay,
          whatsappUrl: cleanUrl(gen.whatsappUrl, fallback.general.whatsappUrl),
          email: cleanText(gen.email, 120, fallback.general.email),
          location: cleanText(gen.location, 140, fallback.general.location),
          mapsUrl: cleanUrl(gen.mapsUrl, fallback.general.mapsUrl),
          workingDays: cleanText(gen.workingDays, 80, fallback.general.workingDays),
          workingHours: cleanText(gen.workingHours, 80, fallback.general.workingHours),
        },
        socialLinks: Array.isArray(input.socialLinks)
          ? input.socialLinks
              .slice(0, 10)
              .map((s) => ({
                label: cleanText(s?.label, 40),
                href: cleanUrl(s?.href, ''),
              }))
              .filter((s) => s.label && s.href)
          : fallback.socialLinks,
      }
    }

    default:
      return fallback
  }
}
