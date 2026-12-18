import { useState } from 'react'
import { MessageCircle, Phone } from 'lucide-react'
import { toTelHref } from '../../data/contact'
import type { ContactProfileItem } from '../../types/cms'
import { FadeIn } from '../shared/FadeIn'

function ProfileAvatar({ name, image }: { name: string; image: string }) {
  const [imgError, setImgError] = useState(false)
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  if (!image || imgError) {
    return (
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-2xl font-bold text-white shadow-md sm:h-28 sm:w-28">
        {initials || 'CL'}
      </div>
    )
  }

  return (
    <img
      src={image}
      alt={`${name} — CareerLens India`}
      onError={() => setImgError(true)}
      className="h-24 w-24 shrink-0 rounded-2xl border border-border object-cover object-top shadow-sm sm:h-28 sm:w-28"
    />
  )
}

export function TeamContactProfiles({
  profiles,
  title = 'Connect Directly With Our Team',
  subtitle = 'Speak or message directly with our mentors for career guidance, counselling, or campus workshops.',
}: {
  profiles: ContactProfileItem[]
  title?: string
  subtitle?: string
}) {
  const visibleProfiles = [...profiles]
    .filter((p) => p.status === 'published')
    .sort((a, b) => a.order - b.order)

  if (visibleProfiles.length === 0) return null

  return (
    <div>
      <FadeIn>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">Direct Team Contact</p>
          <h2 className="mt-2 font-serif text-2xl tracking-tight text-primary md:text-3xl">{title}</h2>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">{subtitle}</p>}
        </div>
      </FadeIn>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {visibleProfiles.map((profile, idx) => {
          const telHref = toTelHref(profile.phone || profile.phoneDisplay)
          const phoneText = profile.phoneDisplay || profile.phone
          return (
            <FadeIn key={profile.id} delay={idx * 0.08} className="h-full">
              <article className="card-premium flex h-full flex-col justify-between p-6 sm:p-7">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <ProfileAvatar name={profile.name} image={profile.image} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-2xl tracking-tight text-primary">{profile.name}</h3>
                    {profile.role && (
                      <p className="mt-1 text-sm font-medium text-secondary">{profile.role}</p>
                    )}
                    <a
                      href={telHref}
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 transition-colors hover:text-primary"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-primary" />
                      <span>{phoneText}</span>
                    </a>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
                  <a
                    href={telHref}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-white"
                  >
                    <Phone className="h-4 w-4" />
                    Call {profile.name}
                  </a>
                  <a
                    href={profile.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-105"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </article>
            </FadeIn>
          )
        })}
      </div>
    </div>
  )
}
