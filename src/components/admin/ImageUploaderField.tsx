import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2, RefreshCw } from 'lucide-react'
import { deleteAdminImage, uploadAdminImage } from '../../lib/cmsApi'

interface ImageUploaderFieldProps {
  label: string
  value: string
  onChange: (nextUrl: string) => void
  hint?: string
}

export function ImageUploaderField({ label, value, onChange, hint }: ImageUploaderFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)
    setUploading(true)
    try {
      const previousUrl = value
      const uploaded = await uploadAdminImage(file)
      onChange(uploaded.url)
      if (previousUrl && previousUrl.startsWith('/api/cms/media?')) {
        void deleteAdminImage(previousUrl).catch(() => {})
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleRemove() {
    setError(null)
    const old = value
    onChange('')
    if (old && (old.startsWith('/api/cms/media?') || old.includes('blob.vercel-storage.com'))) {
      void deleteAdminImage(old).catch(() => {})
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-page/70 p-3 sm:flex-row sm:items-center">
        {value ? (
          <img
            src={value}
            alt={label}
            className="h-20 w-24 shrink-0 rounded-lg border border-border bg-white object-cover"
          />
        ) : (
          <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-white text-muted">
            <ImagePlus className="h-6 w-6 opacity-60" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-white px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : value ? (
                <RefreshCw className="h-3.5 w-3.5" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload Image'}
            </button>

            {value && (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>

          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or upload JPG, PNG, WebP (max 5 MB)"
            className="w-full rounded-lg border border-border bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-secondary"
          />
          {hint && <p className="text-[11px] text-muted">{hint}</p>}
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}
