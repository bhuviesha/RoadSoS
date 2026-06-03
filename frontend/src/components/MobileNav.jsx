import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { LayoutDashboard, Radio, Building2, Phone, Bot } from 'lucide-react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/sos',       icon: Radio,           label: 'SOS',      sos: true },
  { to: '/services',  icon: Building2,       label: 'Services' },
  { to: '/contacts',  icon: Phone,           label: 'Contacts' },
  { to: '/ai',        icon: Bot,             label: 'AI' },
]

export default function MobileNav() {
  const loc = useLocation()
  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t"
      style={{ background: '#0B0F1E', borderColor: '#1A2236', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {NAV.map(({ to, icon: Icon, label, sos }) => {
        const active = loc.pathname === to
        return (
          <Link key={to} to={to}
            className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors"
            style={{ color: active && !sos ? '#DC2626' : '#6B8BAE' }}>
            {sos ? (
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg shadow-red-600/30 ${active ? 'bg-red-700' : 'bg-red-600'}`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            ) : (
              <Icon className={`w-5 h-5 ${active ? 'text-red-500' : ''}`} />
            )}
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
