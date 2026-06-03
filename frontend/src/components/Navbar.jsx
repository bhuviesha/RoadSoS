import React from 'react'
import { Bell, Sun, Moon, MapPin, Wifi } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ location }) {
  const { dark, toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white/80 backdrop-blur border-b border-navy-200 sticky top-0 z-20">
      {/* Left: Live status */}
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-400">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          System Online
        </span>
        {location && (
          <span className="flex items-center gap-1 text-xs text-navy-500 ml-3">
            <MapPin className="w-3 h-3" />
            {location.lat?.toFixed(4)}, {location.lng?.toFixed(4)}
          </span>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Dark mode toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg bg-white hover:bg-navy-100 flex items-center justify-center text-navy-500 hover:text-navy-900 transition-colors"
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <button className="relative w-8 h-8 rounded-lg bg-white hover:bg-navy-100 flex items-center justify-center text-navy-500 hover:text-navy-900 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        {/* Emergency hotline badge */}
        <div className="hidden sm:flex items-center gap-2 bg-red-600/10 border border-red-600/30 text-red-400 text-xs font-medium px-3 py-1.5 rounded-lg">
          <Wifi className="w-3 h-3" />
          Emergency: 112
        </div>
      </div>
    </header>
  )
}
