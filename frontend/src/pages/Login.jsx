﻿import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, AlertCircle, Loader2, MapPin, Bot, Radio, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const PERKS = [
  { icon: Radio,  color: '#EF4444', bg: 'rgba(239,68,68,0.12)',  text: 'One-tap SOS emergency alert' },
  { icon: Bot,    color: '#A855F7', bg: 'rgba(168,85,247,0.12)', text: 'AI-powered emergency guidance' },
  { icon: MapPin, color: '#3B82F6', bg: 'rgba(59,130,246,0.12)', text: 'Live map with nearby services' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [rememberMe, setRememberMe] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const fillDemo = () => setForm({ email: 'sanzaykeerthana@gmail.com', password: 'abc@123' })

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42',
    borderRadius: 10, padding: '12px 44px 12px 44px', color: 'white', fontSize: 14,
    outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0B0F1E', display: 'flex' }}>

      {/* â”€â”€ Left branding panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ display: 'none', width: '45%', background: 'linear-gradient(160deg,#0D1220 0%,#0B0F1E 100%)', borderRight: '1px solid #1A2236', flexDirection: 'column', justifyContent: 'space-between', padding: 48, position: 'relative', overflow: 'hidden' }}
        className="login-left-panel">
        {/* Glow */}
        <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, background: 'radial-gradient(circle,rgba(220,38,38,0.08),transparent)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -100, right: -100, width: 400, height: 400, background: 'radial-gradient(circle,rgba(59,130,246,0.06),transparent)', pointerEvents: 'none' }} />

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', position: 'relative', zIndex: 1 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(220,38,38,0.4)' }}>
            <Shield size={22} color="white" />
          </div>
          <span style={{ fontWeight: 900, fontSize: 22, color: 'white' }}>Road<span style={{ color: '#EF4444' }}>SOS</span></span>
        </Link>

        {/* Headline */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 34, fontWeight: 900, color: 'white', lineHeight: 1.2, marginBottom: 16 }}>
            Your AI emergency<br />companion on the road
          </h2>
          <p style={{ color: '#6B8BAE', fontSize: 15, lineHeight: 1.7, marginBottom: 40 }}>
            Get instant help, AI guidance, and emergency services — all from one platform.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {PERKS.map(({ icon: Icon, color, bg, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, background: bg, border: `1px solid ${color}30`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={16} color={color} />
                </div>
                <span style={{ color: '#8AAAC8', fontSize: 14 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Demo testimonial card */}
        <div style={{ position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }} />
            <span style={{ color: '#22C55E', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>LIVE DEMO RESULT</span>
          </div>
          <p style={{ color: '#8AAAC8', fontSize: 13, lineHeight: 1.6, fontStyle: 'italic' }}>
            "Bike accident at km 23. AI located City General Hospital (1.2 km) and guided emergency response in under 5 seconds."
          </p>
        </div>
      </div>

      {/* â”€â”€ Right form panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 440 }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(220,38,38,0.35)' }}>
                <Shield size={20} color="white" />
              </div>
              <span style={{ fontWeight: 900, fontSize: 22, color: 'white' }}>Road<span style={{ color: '#EF4444' }}>SOS</span></span>
            </Link>
          </div>

          {/* Glassmorphism card */}
          <div style={{ background: 'rgba(17,24,39,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, padding: 36, backdropFilter: 'blur(20px)', boxShadow: '0 40px 80px rgba(0,0,0,0.4)' }}>
            <h1 style={{ fontSize: 26, fontWeight: 900, color: 'white', marginBottom: 4 }}>Welcome back</h1>
            <p style={{ color: '#6B8BAE', fontSize: 14, marginBottom: 28 }}>Sign in to your emergency dashboard</p>

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5', fontSize: 13, borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Email */}
              <div>
                <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, display: 'block', marginBottom: 8, textTransform: 'uppercase' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} color="#4B6180" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                    placeholder="you@example.com" required autoComplete="email"
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#DC2626'}
                    onBlur={e => e.target.style.borderColor = '#1F2C42'}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ color: '#6B8BAE', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' }}>Password</label>
                  <Link to="/forgot-password" style={{ color: '#EF4444', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>Forgot password?</Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} color="#4B6180" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange}
                    placeholder="Enter your password" required autoComplete="current-password"
                    style={{ ...inputStyle, paddingRight: 44 }}
                    onFocus={e => e.target.style.borderColor = '#DC2626'}
                    onBlur={e => e.target.style.borderColor = '#1F2C42'}
                  />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#4B6180', cursor: 'pointer', padding: 0 }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="remember" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: '#DC2626', cursor: 'pointer' }} />
                <label htmlFor="remember" style={{ color: '#8AAAC8', fontSize: 13, cursor: 'pointer' }}>Remember me for 30 days</label>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading} style={{
                background: loading ? '#7F1D1D' : 'linear-gradient(135deg,#DC2626,#B91C1C)',
                color: 'white', border: 'none', borderRadius: 12, padding: '14px 0',
                fontSize: 15, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
                boxShadow: '0 4px 20px rgba(220,38,38,0.3)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%',
                transition: 'opacity 0.2s',
              }}>
                {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Signing in...</> : 'Sign In'}
              </button>
            </form>

            {/* Quick login button */}
            <button onClick={fillDemo} style={{
              width: '100%', marginTop: 12,
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: '11px 0', color: '#8AAAC8', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              ⚡ Use Default Account
            </button>

            <p style={{ color: '#6B8BAE', fontSize: 13, textAlign: 'center', marginTop: 20 }}>
              New to RoadSOS?{' '}
              <Link to="/register" style={{ color: '#EF4444', textDecoration: 'none', fontWeight: 700 }}>Create free account</Link>
            </p>
          </div>

          {/* Bottom tagline */}
          <p style={{ textAlign: 'center', color: '#2A3C56', fontSize: 12, marginTop: 20 }}>
            ðŸ”’ Secured with JWT Â· No data sold Â· Open source
          </p>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .login-left-panel { display: flex !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}



