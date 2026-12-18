import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react'
import { Logo } from '../components/shared/Logo'
import { fetchAuthStatus, loginAdmin, setupInitialAdmin } from '../lib/cmsApi'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [checking, setChecking] = useState(true)
  const [configured, setConfigured] = useState(true)
  const [canSelfSetup, setCanSelfSetup] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'Admin Login — CareerLens India'
    let active = true
    fetchAuthStatus()
      .then((res) => {
        if (!active) return
        setConfigured(res.configured)
        setCanSelfSetup(Boolean(res.canSelfSetup))
        if (res.authenticated) {
          navigate('/admin', { replace: true })
        }
      })
      .catch(() => {
        if (active) setConfigured(false)
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [navigate])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!configured && canSelfSetup) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
      setSubmitting(true)
      try {
        await setupInitialAdmin(email.trim(), password)
        navigate('/admin', { replace: true })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Admin setup failed.')
      } finally {
        setSubmitting(false)
      }
      return
    }

    setSubmitting(true)
    try {
      await loginAdmin(email.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const isSetupMode = !configured && canSelfSetup

  return (
    <div className="flex min-h-screen flex-col justify-between bg-page px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Website
        </Link>
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-2xl border border-border bg-white p-7 shadow-xl shadow-primary/5 sm:p-9">
        <div className="flex flex-col items-start">
          <Logo size="compact" showPoweredBy={false} />
          <div className="mt-6 flex items-center gap-2 rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
            {isSetupMode ? 'First-Time Local Admin Setup' : 'Protected Admin Portal'}
          </div>
          <h1 className="mt-3 font-serif text-3xl text-primary">
            {isSetupMode ? 'Create Admin Account' : 'Sign in to CMS'}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {isSetupMode
              ? 'Set your local admin email and password to unlock the CareerLens India CMS dashboard.'
              : 'Manage CareerLens India content, events, mentorship profiles, and contact details.'}
          </p>
        </div>

        {checking ? (
          <div className="mt-8 flex items-center justify-center py-8 text-sm text-muted">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-secondary" />
            Checking session...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {!configured && !canSelfSetup && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Admin credentials not configured</p>
                  <p className="mt-0.5">
                    Configure <code className="font-mono">ADMIN_EMAIL</code> and{' '}
                    <code className="font-mono">ADMIN_PASSWORD_HASH</code> on the server, or run{' '}
                    <code className="font-mono">npm run admin:setup</code> locally.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">Admin Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@careerlensindia.com"
                  className="w-full rounded-xl border border-border bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/15"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">
                {isSetupMode ? 'Password (min 8 characters)' : 'Password'}
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetupMode ? 'Choose a strong password' : 'Enter your password'}
                  className="w-full rounded-xl border border-border bg-white py-2.5 pr-11 pl-10 text-sm text-slate-800 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-primary"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {isSetupMode && (
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700">Confirm Password</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-border bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 outline-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/15"
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting || (!configured && !canSelfSetup)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-primary-light disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isSetupMode ? (
                <UserPlus className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {submitting
                ? isSetupMode
                  ? 'Creating Admin...'
                  : 'Signing in...'
                : isSetupMode
                  ? 'Create Admin & Open Dashboard'
                  : 'Sign In'}
            </button>
          </form>
        )}
      </div>

      <p className="text-center text-xs text-muted">
        CareerLens India Admin Dashboard &amp; Content Management System
      </p>
    </div>
  )
}
