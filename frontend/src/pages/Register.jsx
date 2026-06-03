import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, AlertCircle, Loader2, CheckCircle, User, Mail, Phone, Lock, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const PASSWORD_RULES = [
  { test: v => v.length >= 6, label: 'At least 6 characters' },
  { test: v => /[A-Z]/.test(v), label: 'One uppercase letter' },
  { test: v => /[0-9]/.test(v), label: 'One number' },
]

const BENEFITS = [
  'Free forever — no hidden fees',
  'AI emergency guidance powered by Groq Llama 3.3',
  'Works with OpenStreetMap — no API keys needed',
  'Instant SOS with one tap',
]

const inputBase = {
  width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42',
  borderRadius: 10, padding: '11px 14px 11px 40px', color: 'white', fontSize: 14,
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

const iconStyle = {
  position: 'absolute', left: 13, top: '50%',
  transform: 'translateY(-50%)', pointerEvents: 'none',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.phone)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Try a different email.')
    } finally {
      setLoading(false)
    }
  }

  const passStrength = PASSWORD_RULES.filter(r => r.test(form.password)).length
  const strengthColors = ['', '#EF4444', '#F59E0B', '#22C55E']
  const strengthLabels = ['', 'Weak', 'Good', 'Strong']

  const focusRed  = e => { e.target.style.borderColor = '#DC2626' }
  const blurGray  = e => { e.target.style.borderColor = '#1F2C42' }

  return (
    <div style={{ minHeight: '100vh', background: '#0B0F1E', display: 'flex' }}>

      {/* ── Left panel ─────────────────────────── */}
      <div style={{ display: 'none', width: '40%', background: 'linear-gradient(160deg,#0D1220 0%,#0B0F1E 100%)', borderRight: '1px solid #1A2236', flexDirection: 'column', justifyContent: 'center', padding: 48, position: 'relative', overflow: 'hidden' }}
        className="register-left-panel">
        <div style={{ position: 'absolute', top: -80, left: -80, width: 350, height: 350, background: 'radial-gradient(circle,rgba(220,38,38,0.07),transparent)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, right: -80, width: 350, height: 350, background: 'radial-gradient(circle,rgba(168,85,247,0.06),transparent)', pointerEvents: 'none' }} />

        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginBottom: 48, position: 'relative', zIndex: 1 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(220,38,38,0.4)' }}>
            <Shield size={22} color="white" />
          </div>
          <span style={{ fontWeight: 900, fontSize: 22, color: 'white' }}>Road<span style={{ color: '#EF4444' }}>SOS</span></span>
        </Link>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 32, fontWeight: 900, color: 'white', lineHeight: 1.2, marginBottom: 16 }}>
            Join thousands<br />staying safe<br />on the road
          </h2>
          <p style={{ color: '#6B8BAE', fontSize: 15, lineHeight: 1.7, marginBottom: 36 }}>
            Create your free account in 30 seconds. No credit card, no subscriptions — ever.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {BENEFITS.map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 20, height: 20, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                  <CheckCircle size={11} color="#22C55E" />
                </div>
                <span style={{ color: '#8AAAC8', fontSize: 14, lineHeight: 1.5 }}>{item}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 40 }}>
            {[
              { val: '< 5s', label: 'Emergency Activation' },
              { val: '100%', label: 'Free Forever' },
              { val: '5', label: 'MCP Tools' },
              { val: 'AI', label: 'Groq Powered' },
            ].map(({ val, label }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 16px', textAlign: 'center' }}>
                <p style={{ color: '#EF4444', fontWeight: 900, fontSize: 22 }}>{val}</p>
                <p style={{ color: '#4B6180', fontSize: 11, marginTop: 2 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ───────────────────── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 520, paddingTop: 20, paddingBottom: 20 }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(220,38,38,0.35)' }}>
                <Shield size={20} color="white" />
              </div>
              <span style={{ fontWeight: 900, fontSize: 22, color: 'white' }}>Road<span style={{ color: '#EF4444' }}>SOS</span></span>
            </Link>
          </div>

          {/* Card */}
          <div style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, padding: '32px 32px', backdropFilter: 'blur(20px)', boxShadow: '0 40px 80px rgba(0,0,0,0.4)' }}>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: 'white', marginBottom: 4 }}>Create your account</h1>
            <p style={{ color: '#6B8BAE', fontSize: 13, marginBottom: 28 }}>Free forever. Set up in under a minute.</p>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5', fontSize: 13, borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* ── Personal Info ── */}
              <div style={{ marginBottom: 6 }}>
                <p style={{ color: '#EF4444', fontSize: 10, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 14 }}>Personal Information</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  {/* Full Name */}
                  <div>
                    <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Full Name *</label>
                    <div style={{ position: 'relative' }}>
                      <User size={14} color="#4B6180" style={iconStyle} />
                      <input
                        name="name" type="text" value={form.name} onChange={handleChange}
                        placeholder="John Doe" required autoComplete="name"
                        style={inputBase}
                        onFocus={focusRed} onBlur={blurGray}
                      />
                    </div>
                  </div>
                  {/* Phone */}
                  <div>
                    <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Phone Number</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={14} color="#4B6180" style={iconStyle} />
                      <input
                        name="phone" type="tel" value={form.phone} onChange={handleChange}
                        placeholder="+91 98765 43210" autoComplete="tel"
                        style={inputBase}
                        onFocus={focusRed} onBlur={blurGray}
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Email Address *</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} color="#4B6180" style={iconStyle} />
                    <input
                      name="email" type="email" value={form.email} onChange={handleChange}
                      placeholder="you@example.com" required autoComplete="email"
                      style={inputBase}
                      onFocus={focusRed} onBlur={blurGray}
                    />
                  </div>
                </div>
              </div>

              {/* ── Password ── */}
              <div style={{ marginBottom: 24 }}>
                <p style={{ color: '#3B82F6', fontSize: 10, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 14, marginTop: 8 }}>Security</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  {/* Password */}
                  <div>
                    <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Password *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={14} color="#4B6180" style={iconStyle} />
                      <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange}
                        placeholder="Min. 6 characters" required autoComplete="new-password"
                        style={{ ...inputBase, paddingRight: 40 }}
                        onFocus={focusRed} onBlur={blurGray}
                      />
                      <button type="button" onClick={() => setShowPass(s => !s)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#4B6180', cursor: 'pointer', padding: 0 }}>
                        {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {form.password && (
                      <div style={{ marginTop: 8 }}>
                        <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                          {[1, 2, 3].map(i => (
                            <div key={i} style={{ height: 3, flex: 1, borderRadius: 4, background: i <= passStrength ? strengthColors[passStrength] : '#1F2C42', transition: 'background 0.3s' }} />
                          ))}
                        </div>
                        {strengthLabels[passStrength] && <p style={{ fontSize: 11, color: strengthColors[passStrength] }}>{strengthLabels[passStrength]} password</p>}
                      </div>
                    )}
                  </div>
                  {/* Confirm Password */}
                  <div>
                    <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Confirm Password *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={14} color="#4B6180" style={iconStyle} />
                      <input name="confirm" type={showConfirm ? 'text' : 'password'} value={form.confirm} onChange={handleChange}
                        placeholder="Repeat password" required autoComplete="new-password"
                        style={{ ...inputBase, paddingRight: 40, borderColor: form.confirm && form.confirm !== form.password ? '#EF4444' : '#1F2C42' }}
                        onFocus={e => { if (!(form.confirm && form.confirm !== form.password)) e.target.style.borderColor = '#DC2626' }}
                        onBlur={e => { if (!(form.confirm && form.confirm !== form.password)) e.target.style.borderColor = '#1F2C42' }}
                      />
                      <button type="button" onClick={() => setShowConfirm(s => !s)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#4B6180', cursor: 'pointer', padding: 0 }}>
                        {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {form.confirm && form.confirm !== form.password && (
                      <p style={{ color: '#EF4444', fontSize: 11, marginTop: 5 }}>Passwords do not match</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading || (form.confirm && form.confirm !== form.password)} style={{
                width: '100%', background: loading ? '#7F1D1D' : 'linear-gradient(135deg,#DC2626,#B91C1C)',
                color: 'white', border: 'none', borderRadius: 12, padding: '14px 0',
                fontSize: 15, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
                boxShadow: '0 4px 20px rgba(220,38,38,0.3)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', gap: 8,
                opacity: (form.confirm && form.confirm !== form.password) ? 0.5 : 1,
              }}>
                {loading
                  ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Creating account...</>
                  : <><UserPlus size={16} /> Create Free Account</>
                }
              </button>
            </form>

            <p style={{ color: '#6B8BAE', fontSize: 13, textAlign: 'center', marginTop: 20 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#EF4444', textDecoration: 'none', fontWeight: 700 }}>Sign in</Link>
            </p>
          </div>

          <p style={{ textAlign: 'center', color: '#2A3C56', fontSize: 12, marginTop: 16 }}>
            Your data is encrypted · Free forever · No ads
          </p>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .register-left-panel { display: flex !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #2A3C56; }
      `}</style>
    </div>
  )
}
