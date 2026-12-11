import { Plus, Trash2 } from 'lucide-react'
import type { ContactSectionData } from '../../../types/cms'
import { TeamContactProfiles } from '../../contact/TeamContactProfiles'
import { EditorCard, StatusBadgeToggle, TextAreaField, TextField } from '../AdminFields'
import { ImageUploaderField } from '../ImageUploaderField'

interface ContactEditorProps {
  value: ContactSectionData
  onChange: (next: ContactSectionData) => void
  showPreview: boolean
}

export function ContactEditor({ value, onChange, showPreview }: ContactEditorProps) {
  const addProfile = () => {
    onChange({
      ...value,
      profiles: [
        ...value.profiles,
        {
          id: `profile-${Date.now()}`,
          name: 'New Contact',
          role: 'Career Advisor',
          phone: '+91 00000 00000',
          phoneDisplay: '+91 00000 00000',
          whatsappUrl: 'https://wa.me/910000000000',
          image: '',
          status: 'draft',
          order: value.profiles.length + 1,
        },
      ],
    })
  }

  return (
    <div className="space-y-6">
      {showPreview && (
        <div className="rounded-2xl border border-secondary/30 bg-white p-6 shadow-sm">
          <TeamContactProfiles
            profiles={value.profiles}
            title={value.teamSectionTitle}
            subtitle={value.teamSectionSubtitle}
          />
          <div className="mt-6 rounded-xl border border-border bg-page p-4 text-xs text-slate-700">
            <p className="font-semibold text-primary">{value.generalSectionTitle}</p>
            <p className="mt-1">
              Phone/WhatsApp: {value.general.phoneDisplay} · Email: {value.general.email} · Location: {value.general.location} · Hours:{' '}
              {value.general.workingDays}, {value.general.workingHours}
            </p>
          </div>
        </div>
      )}

      <EditorCard title="Contact Page Hero & Section Headings" subtitle="Customize headings for the Contact page.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Hero Eyebrow" value={value.heroEyebrow} onChange={(heroEyebrow) => onChange({ ...value, heroEyebrow })} />
          <TextField label="Hero Title" value={value.heroTitle} onChange={(heroTitle) => onChange({ ...value, heroTitle })} />
        </div>
        <TextField label="Hero Subtitle" value={value.heroSubtitle} onChange={(heroSubtitle) => onChange({ ...value, heroSubtitle })} />
        <TextAreaField label="Hero Description" rows={2} value={value.heroDescription} onChange={(heroDescription) => onChange({ ...value, heroDescription })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Team Profiles Section Title"
            value={value.teamSectionTitle}
            onChange={(teamSectionTitle) => onChange({ ...value, teamSectionTitle })}
          />
          <TextField
            label="General Contact Section Title"
            value={value.generalSectionTitle}
            onChange={(generalSectionTitle) => onChange({ ...value, generalSectionTitle })}
          />
        </div>
      </EditorCard>

      <EditorCard
        title={`Team Contact Profiles (${value.profiles.length})`}
        subtitle="Add/remove profiles and edit names, phone/WhatsApp numbers, and profile images."
        action={
          <button
            type="button"
            onClick={addProfile}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Contact Profile
          </button>
        }
      >
        <div className="space-y-4">
          {value.profiles.map((prof, idx) => (
            <div key={prof.id} className="space-y-4 rounded-xl border border-border bg-page/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-primary">{prof.name}</span>
                  <StatusBadgeToggle
                    status={prof.status}
                    onChange={(status) => {
                      const next = [...value.profiles]
                      next[idx] = { ...prof, status }
                      onChange({ ...value, profiles: next })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, profiles: value.profiles.filter((_, i) => i !== idx) })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Name"
                  value={prof.name}
                  onChange={(name) => {
                    const next = [...value.profiles]
                    next[idx] = { ...prof, name }
                    onChange({ ...value, profiles: next })
                  }}
                />
                <TextField
                  label="Role / Title"
                  value={prof.role}
                  onChange={(role) => {
                    const next = [...value.profiles]
                    next[idx] = { ...prof, role }
                    onChange({ ...value, profiles: next })
                  }}
                />
                <TextField
                  label="Display Order"
                  type="number"
                  value={String(prof.order)}
                  onChange={(val) => {
                    const next = [...value.profiles]
                    next[idx] = { ...prof, order: Number(val) || idx + 1 }
                    onChange({ ...value, profiles: next })
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Phone Number (Display & Call)"
                  value={prof.phoneDisplay}
                  onChange={(phoneDisplay) => {
                    const next = [...value.profiles]
                    next[idx] = { ...prof, phoneDisplay, phone: phoneDisplay }
                    onChange({ ...value, profiles: next })
                  }}
                />
                <TextField
                  label="WhatsApp Link (https://wa.me/...)"
                  type="url"
                  value={prof.whatsappUrl}
                  onChange={(whatsappUrl) => {
                    const next = [...value.profiles]
                    next[idx] = { ...prof, whatsappUrl }
                    onChange({ ...value, profiles: next })
                  }}
                />
              </div>

              <ImageUploaderField
                label="Profile Image / Avatar"
                value={prof.image}
                onChange={(image) => {
                  const next = [...value.profiles]
                  next[idx] = { ...prof, image }
                  onChange({ ...value, profiles: next })
                }}
              />
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard title="General Business Contact Information" subtitle="Manage official business phone, WhatsApp, email, location, Maps link, and working hours.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Phone Display"
            value={value.general.phoneDisplay}
            onChange={(phoneDisplay) =>
              onChange({
                ...value,
                general: {
                  ...value.general,
                  phoneDisplay,
                  phone: phoneDisplay.replace(/\D/g, '') || value.general.phone,
                },
              })
            }
          />
          <TextField
            label="WhatsApp URL"
            type="url"
            value={value.general.whatsappUrl}
            onChange={(whatsappUrl) => onChange({ ...value, general: { ...value.general, whatsappUrl } })}
          />
          <TextField
            label="Business Email"
            type="email"
            value={value.general.email}
            onChange={(email) => onChange({ ...value, general: { ...value.general, email } })}
          />
          <TextField
            label="Location Text"
            value={value.general.location}
            onChange={(location) => onChange({ ...value, general: { ...value.general, location } })}
          />
          <TextField
            label="Google Maps Link"
            type="url"
            value={value.general.mapsUrl}
            onChange={(mapsUrl) => onChange({ ...value, general: { ...value.general, mapsUrl } })}
          />
          <TextField
            label="Working Days"
            value={value.general.workingDays}
            onChange={(workingDays) => onChange({ ...value, general: { ...value.general, workingDays } })}
          />
          <TextField
            label="Working Hours"
            value={value.general.workingHours}
            onChange={(workingHours) => onChange({ ...value, general: { ...value.general, workingHours } })}
          />
        </div>
      </EditorCard>

      <EditorCard
        title="Social Links"
        subtitle="Manage official social media URLs shown on the Contact page and Footer."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                socialLinks: [...value.socialLinks, { label: 'LinkedIn', href: 'https://' }],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Add Link
          </button>
        }
      >
        <div className="space-y-3">
          {value.socialLinks.map((link, idx) => (
            <div key={idx} className="grid items-end gap-3 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <TextField
                  label="Platform Label"
                  value={link.label}
                  onChange={(label) => {
                    const next = [...value.socialLinks]
                    next[idx] = { ...link, label }
                    onChange({ ...value, socialLinks: next })
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <TextField
                  label="URL"
                  type="url"
                  value={link.href}
                  onChange={(href) => {
                    const next = [...value.socialLinks]
                    next[idx] = { ...link, href }
                    onChange({ ...value, socialLinks: next })
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => onChange({ ...value, socialLinks: value.socialLinks.filter((_, i) => i !== idx) })}
                className="inline-flex h-[42px] items-center justify-center rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </EditorCard>
    </div>
  )
}
