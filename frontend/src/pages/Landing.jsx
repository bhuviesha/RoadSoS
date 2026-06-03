import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield, AlertTriangle, Bot, MapPin, Phone, ChevronRight,
  Zap, Clock, CheckCircle, Radio, Building2, HeartPulse, Truck, Star
} from 'lucide-react'

const FEATURES = [
  {
    icon: Radio, color: '#EF4444', glow: 'rgba(239,68,68,0.15)',
    title: 'One-Tap SOS Alert',
    desc: 'Single button triggers the complete emergency chain — hospital, police, and all your contacts notified in under 5 seconds.',
  },
  {
    icon: MapPin, color: '#3B82F6', glow: 'rgba(59,130,246,0.15)',
    title: 'Live Location Tracking',
    desc: 'Real-time GPS pinpoints your exact position and streams it live to emergency responders and family members.',
  },
  {
    icon: Building2, color: '#A855F7', glow: 'rgba(168,85,247,0.15)',
    title: 'Nearest Hospitals',
    desc: 'Instantly finds and routes you to the closest hospitals, trauma centers, and emergency clinics via OpenStreetMap.',
  },
  {
    icon: Bot, color: '#8B5CF6', glow: 'rgba(139,92,246,0.15)',
    title: 'AI Emergency Guidance',
    desc: 'Groq Llama 3.3 analyzes your accident description and delivers step-by-step first-aid tailored to your specific injuries.',
  },
  {
    icon: HeartPulse, color: '#22C55E', glow: 'rgba(34,197,94,0.15)',
    title: 'Ambulance Services',
    desc: 'Locates and alerts the nearest ambulance station with your GPS coordinates for fastest possible dispatch.',
  },
  {
    icon: Phone, color: '#F59E0B', glow: 'rgba(245,158,11,0.15)',
    title: 'Emergency Contacts',
    desc: 'Auto-notifies your saved guardians and family with your live location the moment an SOS is activated.',
  },
]

const STATS = [
  { value: '< 5s', label: 'SOS Activation', icon: Zap, color: '#EF4444' },
  { value: '24/7', label: 'Always Available', icon: Clock, color: '#3B82F6' },
  { value: '100%', label: 'Free Forever', icon: CheckCircle, color: '#22C55E' },
  { value: 'AI', label: 'Groq Llama 3.3', icon: Bot, color: '#A855F7' },
]

const STEPS = [
  { num: '01', icon: Radio, color: '#EF4444', title: 'Press SOS', desc: 'One tap captures your live GPS and triggers the emergency protocol instantly.' },
  { num: '02', icon: Bot, color: '#8B5CF6', title: 'AI Takes Over', desc: 'The AI agent dispatches tools — finding hospitals, police, and calling your contacts.' },
  { num: '03', icon: CheckCircle, color: '#22C55E', title: 'Help Arrives', desc: 'Receive first-aid guidance while emergency services are already on their way.' },
]

const TRUST = ['IIT Madras Hackathon', 'Built on OpenStreetMap', 'Groq AI Powered', 'No API Keys Required', 'Open Source Ready']

export default function Landing() {
  const [pulse, setPulse] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => { setPulse(p => !p); setTick(x => x + 1) }, 1500)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ background: '#0B0F1E', minHeight: '100vh', color: 'white', overflowX: 'hidden' }}>

      {/* â”€â”€ Navbar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(11,15,30,0.92)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(26,34,54,0.8)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 22px rgba(220,38,38,0.45)', flexShrink: 0 }}>
              <Shield size={20} color="white" />
            </div>
            <span style={{ fontWeight: 900, fontSize: 22, color: 'white', letterSpacing: '-0.3px' }}>
              Road<span style={{ color: '#EF4444' }}>SOS</span>
            </span>
          </Link>
        </div>
      </nav>

      {/* â”€â”€ Hero â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ paddingTop: 140, paddingBottom: 80, paddingLeft: 24, paddingRight: 24, position: 'relative', overflow: 'hidden' }}>
        {/* Glow blobs */}
        <div style={{ position: 'absolute', top: 60, left: '50%', transform: 'translateX(-50%)', width: 700, height: 500, background: 'radial-gradient(ellipse,rgba(220,38,38,0.08) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 200, left: '10%', width: 300, height: 300, background: 'radial-gradient(circle,rgba(59,130,246,0.06) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 150, right: '8%', width: 250, height: 250, background: 'radial-gradient(circle,rgba(168,85,247,0.06) 0%,transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          {/* Live badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: 100, padding: '6px 16px', marginBottom: 32 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block', opacity: pulse ? 1 : 0.3, transition: 'opacity 0.5s' }} />
            <span style={{ color: '#FCA5A5', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>AI-POWERED EMERGENCY RESPONSE PLATFORM</span>
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: 'clamp(40px,6vw,72px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 24, letterSpacing: -1 }}>
            Emergency Help,{' '}
            <span style={{ background: 'linear-gradient(135deg,#EF4444,#F97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              One Tap Away
            </span>
          </h1>
          <p style={{ color: '#8AAAC8', fontSize: 20, maxWidth: 620, margin: '0 auto 40px', lineHeight: 1.7 }}>
            RoadSOS uses AI to guide you through road accidents — finding hospitals, alerting police, notifying your family, and providing first aid — instantly.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
            <Link to="/register" style={{
              background: 'linear-gradient(135deg,#DC2626,#B91C1C)', color: 'white', fontWeight: 800,
              padding: '16px 36px', borderRadius: 14, textDecoration: 'none', fontSize: 17,
              boxShadow: '0 8px 30px rgba(220,38,38,0.4)', display: 'flex', alignItems: 'center', gap: 8,
              transition: 'transform 0.2s',
            }}>
              Get Started — It's Free <ChevronRight size={18} />
            </Link>
            <Link to="/login" style={{
              color: '#8AAAC8', fontWeight: 600, padding: '16px 36px', borderRadius: 14,
              textDecoration: 'none', fontSize: 17, border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
            }}>
              Sign In
            </Link>
          </div>
          <p style={{ color: '#4B6180', fontSize: 13 }}>No credit card Â· No API keys Â· Works immediately</p>
        </div>

        {/* Hero dashboard mockup */}
        <div style={{ maxWidth: 900, margin: '60px auto 0', position: 'relative', zIndex: 1 }}>
          {/* Glow behind card */}
          <div style={{ position: 'absolute', inset: -1, background: 'linear-gradient(135deg,rgba(220,38,38,0.3),rgba(59,130,246,0.2),rgba(168,85,247,0.2))', borderRadius: 24, filter: 'blur(20px)', opacity: 0.6 }} />
          <div style={{ position: 'relative', background: '#111827', border: '1px solid #1A2236', borderRadius: 20, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }}>
            {/* Mock browser bar */}
            <div style={{ background: '#0B0F1E', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #1A2236' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#F59E0B' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#22C55E' }} />
              <div style={{ flex: 1, background: '#1A2236', borderRadius: 6, padding: '4px 12px', marginLeft: 8, fontSize: 11, color: '#6B8BAE' }}>
                roadsos.ai/dashboard
              </div>
            </div>
            {/* Mock dashboard content */}
            <div style={{ padding: 24 }}>
              {/* Status bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px 16px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', opacity: pulse ? 1 : 0.3, transition: 'opacity 0.5s' }} />
                <span style={{ color: '#FCA5A5', fontSize: 13, fontWeight: 700 }}>Emergency Response Active</span>
                <span style={{ marginLeft: 'auto', color: '#4B6180', fontSize: 12 }}>GPS: 28.6139Â°N, 77.2090Â°E Â· Accuracy Â±8m</span>
              </div>
              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Nearest Hospital', val: '1.2 km', sub: 'City General', color: '#3B82F6' },
                  { label: 'Police Station', val: '0.8 km', sub: 'Central Station', color: '#F59E0B' },
                  { label: 'Ambulance', val: '0.5 km', sub: '108 Dispatched', color: '#22C55E' },
                  { label: 'Contacts Notified', val: '3 / 3', sub: 'All Alerted', color: '#A855F7' },
                ].map(item => (
                  <div key={item.label} style={{ background: '#1A2236', borderRadius: 12, padding: 14, textAlign: 'center' }}>
                    <p style={{ color: item.color, fontWeight: 800, fontSize: 20, marginBottom: 2 }}>{item.val}</p>
                    <p style={{ color: 'white', fontSize: 11, fontWeight: 600, marginBottom: 2 }}>{item.label}</p>
                    <p style={{ color: '#4B6180', fontSize: 10 }}>{item.sub}</p>
                  </div>
                ))}
              </div>
              {/* AI response preview */}
              <div style={{ background: '#1A2236', borderRadius: 12, padding: 16, border: '1px solid rgba(168,85,247,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <div style={{ width: 28, height: 28, background: 'rgba(168,85,247,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={14} color="#A855F7" />
                  </div>
                  <span style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>AI Emergency Guidance</span>
                  <span style={{ marginLeft: 'auto', color: '#22C55E', fontSize: 11, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 100, padding: '2px 8px' }}>Active</span>
                </div>
                <p style={{ color: '#8AAAC8', fontSize: 12, lineHeight: 1.6 }}>
                  <strong style={{ color: '#A855F7' }}>FIRST AID:</strong> 1. Move to safety and turn on hazard lights. 2. Apply firm pressure to the wound. 3. Do NOT move the injured person. 4. Stay on the line with emergency services. Help is 4 minutes away.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* â”€â”€ Trust bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ borderTop: '1px solid #1A2236', borderBottom: '1px solid #1A2236', padding: '14px 24px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 48, justifyContent: 'center', flexWrap: 'wrap' }}>
          {TRUST.map(item => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Star size={12} color="#EF4444" fill="#EF4444" />
              <span style={{ color: '#4B6180', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap' }}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* â”€â”€ Stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24 }}>
          {STATS.map(({ value, label, icon: Icon, color }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, background: color + '15', border: `1px solid ${color}30`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Icon size={22} color={color} />
              </div>
              <p style={{ fontSize: 40, fontWeight: 900, color: 'white', lineHeight: 1 }}>{value}</p>
              <p style={{ color: '#6B8BAE', fontSize: 13, marginTop: 6 }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* â”€â”€ Features â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ padding: '80px 24px', background: 'rgba(255,255,255,0.01)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', color: '#EF4444', fontSize: 12, fontWeight: 700, letterSpacing: 2, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 100, padding: '4px 14px', marginBottom: 16 }}>
              FEATURES
            </div>
            <h2 style={{ fontSize: 40, fontWeight: 900, marginBottom: 16 }}>Everything you need in an emergency</h2>
            <p style={{ color: '#8AAAC8', fontSize: 18, maxWidth: 560, margin: '0 auto' }}>Built for real road accidents. Fast, reliable, and completely free.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 20 }}>
            {FEATURES.map(({ icon: Icon, color, glow, title, desc }) => (
              <div key={title} style={{
                background: '#111827', border: '1px solid #1A2236', borderRadius: 20, padding: 28,
                transition: 'border-color 0.3s, transform 0.3s', cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = color + '50'; e.currentTarget.style.transform = 'translateY(-4px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2236'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ width: 52, height: 52, background: glow, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, border: `1px solid ${color}25` }}>
                  <Icon size={24} color={color} />
                </div>
                <h3 style={{ color: 'white', fontWeight: 700, fontSize: 18, marginBottom: 10 }}>{title}</h3>
                <p style={{ color: '#6B8BAE', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* â”€â”€ How it works â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', color: '#3B82F6', fontSize: 12, fontWeight: 700, letterSpacing: 2, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 100, padding: '4px 14px', marginBottom: 16 }}>
              HOW IT WORKS
            </div>
            <h2 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>From accident to help in 3 steps</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 32, position: 'relative' }}>
            {/* Connector line */}
            <div style={{ position: 'absolute', top: 40, left: '20%', right: '20%', height: 1, background: 'linear-gradient(90deg,#EF4444,#8B5CF6,#22C55E)', opacity: 0.3 }} />
            {STEPS.map(({ num, icon: Icon, color, title, desc }) => (
              <div key={num} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ width: 80, height: 80, background: color + '12', border: `2px solid ${color}35`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', position: 'relative' }}>
                  <Icon size={32} color={color} />
                  <div style={{ position: 'absolute', top: -10, right: -10, width: 24, height: 24, background: color, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: 'white', border: '2px solid #0B0F1E' }}>{num.replace('0','')}</div>
                </div>
                <h3 style={{ color: 'white', fontWeight: 800, fontSize: 18, marginBottom: 10 }}>{title}</h3>
                <p style={{ color: '#6B8BAE', fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* â”€â”€ CTA â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 32 }}>
            <div style={{ position: 'absolute', inset: -4, background: 'rgba(220,38,38,0.3)', borderRadius: 24, filter: 'blur(20px)' }} />
            <div style={{ position: 'relative', width: 80, height: 80, background: 'linear-gradient(135deg,#DC2626,#991B1B)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(220,38,38,0.4)' }}>
              <Shield size={36} color="white" />
            </div>
          </div>
          <h2 style={{ fontSize: 44, fontWeight: 900, marginBottom: 16 }}>Stay safe on every journey</h2>
          <p style={{ color: '#8AAAC8', fontSize: 18, marginBottom: 36 }}>Join RoadSOS — free forever. No setup, no subscription, no credit card required.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" style={{
              background: 'linear-gradient(135deg,#DC2626,#B91C1C)', color: 'white', fontWeight: 800,
              padding: '16px 40px', borderRadius: 14, textDecoration: 'none', fontSize: 18,
              boxShadow: '0 8px 40px rgba(220,38,38,0.4)', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              Create Free Account <ChevronRight size={18} />
            </Link>
          </div>
          <p style={{ color: '#4B6180', fontSize: 13, marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#EF4444', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </section>

      {/* â”€â”€ Footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <footer style={{ borderTop: '1px solid #1A2236', padding: '32px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, background: '#DC2626', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={14} color="white" />
            </div>
            <span style={{ fontWeight: 900, color: 'white' }}>Road<span style={{ color: '#EF4444' }}>SOS</span></span>
            <span style={{ color: '#4B6180', fontSize: 13 }}>— AI Emergency Platform</span>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[{ to: '/login', label: 'Sign In' }, { to: '/register', label: 'Register' }].map(({ to, label }) => (
              <Link key={to} to={to} style={{ color: '#6B8BAE', fontSize: 13, textDecoration: 'none' }}>{label}</Link>
            ))}
          </div>
          <p style={{ color: '#2A3C56', fontSize: 12 }}>Built with Groq Â· OpenStreetMap Â· React Â· FastAPI</p>
        </div>
      </footer>
    </div>
  )
}

