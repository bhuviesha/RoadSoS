import React, { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, CheckCircle, Loader2, AlertCircle, KeyRound } from 'lucide-react'
import api from '../services/api'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const token = searchParams.get('token') || ''
  const email = searchParams.get('email') || ''

  const [form, setForm]       = useState({ password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(true)
  const [tokenValid, setTokenValid] = useState(false)
  const [done, setDone]       = useState(false)
  const [error, setError]     = useState('')

  // Verify the token is still valid when the page loads
  useEffect(() => {
    if (!token) {
      setError('No reset token found. Please request a new reset link.')
      setVerifying(false)
      return
    }
    api.post('/api/auth/verify-reset-token', null, { params: { token } })
      .then(() => setTokenValid(true))
      .catch(() => setError('This reset link is invalid or has expired. Please request a new one.'))
      .finally(() => setVerifying(false))
  }, [token])

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }

    setError('')
    setLoading(true)
    try {
      await api.post('/api/auth/reset-password', {
        token,
        new_password: form.password,
      })
      setDone(true)
      // Redirect to login after 3 seconds
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reset password. The link may have expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-black text-xl">RoadSOS</span>
          </Link>
        </div>

        <div className="card p-8 shadow-2xl">
          {/* Verifying token */}
          {verifying && (
            <div className="flex flex-col items-center py-8 gap-3 text-navy-500">
              <Loader2 className="w-8 h-8 animate-spin text-red-500" />
              <p className="text-sm">Verifying reset link...</p>
            </div>
          )}

          {/* Invalid token */}
          {!verifying && !tokenValid && !done && (
            <>
              <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-7 h-7 text-red-400" />
              </div>
              <h1 className="text-2xl font-black text-navy-900 text-center mb-3">Link Expired</h1>
              <p className="text-navy-500 text-sm text-center mb-8">{error}</p>
              <Link to="/forgot-password" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                Request New Link
              </Link>
            </>
          )}

          {/* Reset form */}
          {!verifying && tokenValid && !done && (
            <>
              <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <KeyRound className="w-7 h-7 text-red-400" />
              </div>
              <h1 className="text-2xl font-black text-navy-900 text-center mb-2">Set new password</h1>
              {email && (
                <p className="text-navy-500 text-sm text-center mb-8">
                  Resetting password for <span className="text-navy-900 font-medium">{email}</span>
                </p>
              )}

              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-navy-500 uppercase tracking-wider block mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      placeholder="Min 6 characters" className="input-field pr-11" required autoFocus
                    />
                    <button type="button" onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-500 hover:text-navy-400">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy-500 uppercase tracking-wider block mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password" value={form.confirm}
                    onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                    placeholder="Repeat new password" className="input-field" required
                  />
                  {form.confirm && form.confirm !== form.password && (
                    <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                  )}
                </div>
                <button type="submit" disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</>
                    : 'Update Password'
                  }
                </button>
              </form>
            </>
          )}

          {/* Success */}
          {done && (
            <>
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h1 className="text-2xl font-black text-navy-900 text-center mb-3">Password Updated!</h1>
              <p className="text-navy-500 text-sm text-center mb-8">
                Your password has been reset successfully. Redirecting to login...
              </p>
              <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                Sign In Now
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

