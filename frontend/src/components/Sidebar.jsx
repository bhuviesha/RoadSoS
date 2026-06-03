import React from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Radio, Building2, Bot, Phone, Bell, Shield } from 'lucide-react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/sos',       icon: Radio,           label: 'SOS Emergency' },
  { to: '/services',  icon: Building2,       label: 'Nearby Services' },
  { to: '/ai',        icon: Bot,             label: 'AI Assistant' },
  { to: '/contacts',  icon: Phone,           label: 'Emergency Contacts' },
  { to: '/report',    icon: Bell,            label: 'My Alerts' },
]

export default function Sidebar() {
  const loc = useLocation()
  const navigate = useNavigate()

  return (
    <aside className="hidden lg:flex w-56 flex-shrink-0 flex-col h-screen border-r"
      style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b" style={{ borderColor: '#1A2236' }}>
        <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-600/30 flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-black text-lg leading-none">
            <span className="text-white">Road</span><span className="text-red-500">SOS</span>
          </h1>
          <p className="text-xs mt-0.5" style={{ color: '#6B8BAE' }}>Your Safety. Our Priority.</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = loc.pathname === to
          return (
            <Link key={to} to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              style={{ background: active ? '#DC2626' : 'transparent', color: active ? 'white' : '#8AAAC8' }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Tap to SOS */}
      <div className="p-4">
        <div className="relative flex justify-center mb-1">
          <div className="absolute inset-0 flex justify-center">
            <div className="w-28 h-28 rounded-full animate-ping opacity-20" style={{ background: '#DC2626' }} />
          </div>
          <button
            onClick={() => navigate('/sos')}
            className="relative w-28 h-28 rounded-full text-white text-base font-black shadow-lg shadow-red-600/40 hover:bg-red-700 transition-colors"
            style={{ background: '#DC2626' }}>
            Tap to<br />SOS
          </button>
        </div>
      </div>
    </aside>
  )
}

