export const CONTACT = {
  name: 'Rohith R',
  phone: '6361910673',
  phoneDisplay: '+91 63619 10673',
  phoneHref: 'tel:+916361910673',
  whatsappHref: 'https://wa.me/916361910673',
  email: 'careerlensindia@gmail.com',
  emailHref: 'mailto:careerlensindia@gmail.com',
  location: 'Bangalore, Karnataka',
  mapsHref: 'https://maps.google.com/?q=Bangalore,Karnataka,India',
  workingHours: 'Monday–Saturday',
  workingTime: '9:00 AM–7:00 PM',
} as const

export interface TeamContactProfile {
  id: string
  name: string
  role: string
  phone: string
  phoneDisplay: string
  whatsappUrl: string
  image: string
  status: 'published' | 'draft'
  order: number
}

export const TEAM_CONTACT_PROFILES: TeamContactProfile[] = [
  {
    id: 'profile-rohith',
    name: 'Rohith',
    role: 'Career Guidance & Counselling',
    phone: '+91 63619 10673',
    phoneDisplay: '+91 63619 10673',
    whatsappUrl: 'https://wa.me/916361910673',
    image: '/images/contact/rohith.jpg',
    status: 'published',
    order: 1,
  },
  {
    id: 'profile-arun',
    name: 'Arun',
    role: 'Workshops & Mentorship',
    phone: '+91 86603 97320',
    phoneDisplay: '+91 86603 97320',
    whatsappUrl: 'https://wa.me/918660397320',
    image: '/images/contact/arun.jpg',
    status: 'published',
    order: 2,
  },
]

export const CONSULTATION_TOPICS = [
  'Career Guidance',
  'College Selection',
  'Branch Selection',
  'Mentorship',
  'Workshop Enquiry',
  'College Partnership',
  'Corporate Partnership',
] as const

export type ConsultationTopic = (typeof CONSULTATION_TOPICS)[number]

export const INSTITUTION_OFFERINGS = [
  'Career Awareness Sessions',
  'Industrial Workshops',
  'Placement Training',
  'Mentorship Programs',
] as const

export const AUDIENCE_TYPES = ['Student', 'Parent', 'College', 'Company'] as const

export type AudienceType = (typeof AUDIENCE_TYPES)[number]

export function toTelHref(phoneOrDisplay: string) {
  const cleaned = phoneOrDisplay.replace(/[^\d+]/g, '')
  if (!cleaned) return CONTACT.phoneHref
  if (cleaned.startsWith('+')) return `tel:${cleaned}`
  return `tel:+${cleaned.startsWith('91') ? cleaned : `91${cleaned}`}`
}

export function whatsappWithMessage(message: string, baseHref: string = CONTACT.whatsappHref) {
  return `${baseHref}?text=${encodeURIComponent(message)}`
}

export function consultationWhatsAppLink(topic: ConsultationTopic, baseHref: string = CONTACT.whatsappHref) {
  return whatsappWithMessage(
    `Hi CareerLens India! I'd like to book a free consultation for: ${topic}.`,
    baseHref,
  )
}
