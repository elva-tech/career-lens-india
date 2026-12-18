export type PublishStatus = 'published' | 'draft'

export type CmsSectionKey =
  | 'home'
  | 'programs'
  | 'counselling'
  | 'roadmaps'
  | 'campusImpact'
  | 'mentorship'
  | 'about'
  | 'contact'

export interface HomeBannerData {
  enabled: boolean
  text: string
  linkLabel: string
  linkHref: string
}

export interface StudentStageItem {
  id: string
  title: string
  description: string
  icon: string
}

export interface HighlightItem {
  id: string
  title: string
  description: string
}

export interface WorkshopItem {
  id: string
  technology: string
  date: string
  mode: string
  ctaLabel: string
  ctaHref: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface CustomFeatureItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  linkLabel: string
  linkHref: string
  status: PublishStatus
}

export interface HomeSectionData {
  badge: string
  heroTitle: string
  heroSubtitle: string
  heroPrimaryCtaLabel: string
  heroPrimaryCtaHref: string
  heroSecondaryCtaLabel: string
  banner: HomeBannerData
  problemsTitle: string
  problemsSubtitle: string
  problems: string[]
  problemsConclusion: string
  howWeHelpTitle: string
  howWeHelpSubtitle: string
  studentStages: StudentStageItem[]
  highlightsTitle: string
  highlights: HighlightItem[]
  customFeaturesTitle: string
  customFeaturesSubtitle: string
  customFeatures: CustomFeatureItem[]
  workshopsTitle: string
  workshopsSubtitle: string
  workshops: WorkshopItem[]
  faqsTitle: string
  faqs: FaqItem[]
}

export interface ProgramItem {
  id: string
  title: string
  category: string
  description: string
  icon: string
  image: string
  linkLabel: string
  linkHref: string
  status: PublishStatus
  order: number
}

export interface ProgramsSectionData {
  title: string
  subtitle: string
  ctaLabel: string
  items: ProgramItem[]
}

export interface CounsellingStatItem {
  value: string
  label: string
}

export interface CounsellingServiceItem {
  id: string
  title: string
  description: string
  image: string
  linkLabel: string
  linkHref: string
  icon: string
  status: PublishStatus
}

export interface CounsellingSectionData {
  eyebrow: string
  title: string
  subtitle: string
  heroImage: string
  primaryCtaLabel: string
  primaryCtaHref: string
  secondaryCtaLabel: string
  stats: CounsellingStatItem[]
  servicesTitle: string
  servicesSubtitle: string
  services: CounsellingServiceItem[]
  contactPhone: string
  contactWhatsapp: string
  contactEmail: string
  contactNote: string
  guideTitle: string
  guideDescription: string
  keaPortalLink: string
  keaDescription: string
}

export interface RoadmapItem {
  id: string
  title: string
  stage: string
  summary: string
  steps: string[]
  skills: string[]
  education: string
  opportunities: string[]
  mediaUrl: string
  linkLabel: string
  linkHref: string
  status: PublishStatus
  order: number
}

export interface RoadmapsSectionData {
  title: string
  subtitle: string
  journeySteps: string[]
  items: RoadmapItem[]
}

export interface CampusEventImageItem {
  src: string
  alt: string
}

export interface CampusEventItem {
  id: string
  slug: string
  eventType:
    | 'Guest Lecture'
    | 'Industrial Workshop'
    | 'Technology Session'
    | 'Career Guidance'
    | 'Placement Preparation'
    | 'Faculty Development'
  topic: string
  institution: string
  location: string
  description: string
  tags: string[]
  images: CampusEventImageItem[]
  date?: string
  featured: boolean
  order: number
  status: PublishStatus
}

export interface CampusImpactSectionData {
  title: string
  subtitle: string
  events: CampusEventItem[]
  partnerTitle: string
  partnerSubtitle: string
  partnerFeatures: string[]
  collaborationsTitle: string
  collaborationsDescription: string
  collaborationsAreas: string[]
}

export interface MentorItem {
  id: string
  name: string
  role: string
  expertise: string[]
  experience: string
  description: string
  image: string
  linkLabel: string
  linkHref: string
  status: PublishStatus
  order: number
}

export interface MentorshipSectionData {
  title: string
  subtitle: string
  mentors: MentorItem[]
}

export interface TeamMemberItem {
  id: string
  name: string
  role: string
  bio: string
  image: string
  status: PublishStatus
}

export interface AboutSectionData {
  title: string
  introduction: string
  mission: string
  visionQuote: string
  badges: string[]
  heroImage: string
  team: TeamMemberItem[]
}

export interface ContactProfileItem {
  id: string
  name: string
  role: string
  phone: string
  phoneDisplay: string
  whatsappUrl: string
  image: string
  status: PublishStatus
  order: number
}

export interface GeneralContactData {
  phone: string
  phoneDisplay: string
  whatsappUrl: string
  email: string
  location: string
  mapsUrl: string
  workingDays: string
  workingHours: string
}

export interface SocialLinkItem {
  label: string
  href: string
}

export interface ContactSectionData {
  heroEyebrow: string
  heroTitle: string
  heroSubtitle: string
  heroDescription: string
  teamSectionTitle: string
  teamSectionSubtitle: string
  generalSectionTitle: string
  generalSectionSubtitle: string
  profiles: ContactProfileItem[]
  general: GeneralContactData
  socialLinks: SocialLinkItem[]
}

export interface CmsDocument {
  home: HomeSectionData
  programs: ProgramsSectionData
  counselling: CounsellingSectionData
  roadmaps: RoadmapsSectionData
  campusImpact: CampusImpactSectionData
  mentorship: MentorshipSectionData
  about: AboutSectionData
  contact: ContactSectionData
}

export interface SectionPublishMeta {
  published: boolean
  hasUnpublishedChanges: boolean
  lastSavedAt: string | null
  lastPublishedAt: string | null
}

export interface ActivityLogEntry {
  id: string
  timestamp: string
  actorEmail: string
  action: 'login' | 'logout' | 'save_draft' | 'publish' | 'unpublish' | 'upload_media' | 'delete_media' | 'reset'
  section: CmsSectionKey | 'auth' | 'media' | 'all'
  summary: string
}

export interface AdminCmsState {
  draft: CmsDocument
  published: CmsDocument
  sectionMeta: Record<CmsSectionKey, SectionPublishMeta>
  activity: ActivityLogEntry[]
  updatedAt: string
}

export interface AuthStatusResponse {
  authenticated: boolean
  configured: boolean
  canSelfSetup?: boolean
  user: { email: string; role: 'admin' } | null
}
