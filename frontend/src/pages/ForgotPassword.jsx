import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Shield, Mail, ArrowLeft, CheckCircle, Loader2, AlertCircle } from 'lucide-react'
import emailjs from '@emailjs/browser'
import api from '../services/api'

// EmailJS config — add these to frontend/.env
// Get free keys at emailjs.com (200 emails/month, no credit card)
const EJS_SERVICE  = import.meta.env.VITE_EMAILJS_SERVICE_ID  || ''
const EJS_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || ''
const EJS_KEY      = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || ''

export default function ForgotPassword() {
  const [email, setEmail]     = useState('')
  const [sent, setSent]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    if (!email) return
    setError('')
    setLoading(true)

    try {
      // Step 1: Backend generates a secure reset token tied to this email
      const { data } = await api.post('/api/auth/forgot-password', { email })
      const { token, user_name } = data

      // Step 2: Build reset link pointing to /reset-password
      const resetLink = `${window.location.origin}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`

      if (EJS_SERVICE && EJS_TEMPLATE && EJS_KEY) {
        // Step 3a: Send real email via EmailJS
        await emailjs.send(
          EJS_SERVICE,
          EJS_TEMPLATE,
          {
            email:       email,          // matches {{email}} in your EmailJS template
            to_name:     user_name || email,
            link:        resetLink,      // matches {{link}} in EmailJS template
            app_name:    'RoadSOS',
            expire_time: '1 hour',
          },
          EJS_KEY
        )
      } else {
        // Step 3b: EmailJS not set up — show link in console for dev testing
        console.info(
          '%c[RoadSOS] Password Reset Link (EmailJS not configured):\n%c' + resetLink,
          'color:#ef4444;font-weight:bold',
          'color:#94a3b8'
        )
      }

      setSent(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.')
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
          {!sent ? (
            <>
              <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Mail className="w-7 h-7 text-blue-400" />
              </div>
              <h1 className="text-2xl font-black text-navy-900 text-center mb-2">Forgot your password?</h1>
              <p className="text-navy-500 text-sm text-center mb-8 leading-relaxed">
                Enter your registered email and we'll send you a reset link instantly.
              </p>

              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}

              {/* Dev notice when EmailJS not configured */}
              {!EJS_SERVICE && (
                <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs rounded-xl px-4 py-3 mb-5">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>EmailJS not configured — reset link will print in the browser console (F12 → Console).</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-navy-500 uppercase tracking-wider block mb-2">
                    Email Address
                  </label>
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className="input-field"
                    required autoFocus
                  />
                </div>
                <button type="submit" disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending link...</>
                    : <><Mail className="w-4 h-4" /> Send Reset Link</>
                  }
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h1 className="text-2xl font-black text-navy-900 text-center mb-3">Check your inbox</h1>
              <p className="text-navy-500 text-sm text-center mb-2">We sent a password reset link to</p>
              <p className="text-navy-900 font-semibold text-center mb-8 break-all">{email}</p>

              <div className="bg-navy-100/80 border border-navy-300 rounded-xl p-4 mb-6 space-y-2">
                <p className="text-navy-400 text-sm text-center">Didn't receive it? Check your spam folder.</p>
                <p className="text-center">
                  <button onClick={() => { setSent(false); setError('') }}
                    className="text-red-400 hover:underline text-sm">
                    Resend reset link
                  </button>
                </p>
              </div>

              <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                Back to Sign In
              </Link>
            </>
          )}

          <Link to="/login"
            className="flex items-center justify-center gap-2 text-navy-500 hover:text-navy-900 text-sm mt-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}

