import React, { useState } from 'react'
import { AlertTriangle, Phone } from 'lucide-react'
import { emergencyAPI } from '../services/api'

export default function SOSButton({ location, onResponse }) {
  const [state, setState] = useState('idle') // idle | activating | active | done

  const handleSOS = async () => {
    if (state !== 'idle') return
    setState('activating')
    try {
      const { data } = await emergencyAPI.sos({
        latitude: location?.lat || 0,
        longitude: location?.lng || 0,
        description: 'SOS Emergency activated via RoadSOS app',
      })
      setState('active')
      onResponse?.(data)
      setTimeout(() => setState('done'), 8000)
    } catch {
      setState('idle')
    }
  }

  const isIdle = state === 'idle'
  const isActivating = state === 'activating'
  const isActive = state === 'active' || state === 'done'

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Main SOS button */}
      <div className="relative">
        {/* Outer rings */}
        {(isActive || isActivating) && (
          <>
            <div className="absolute inset-0 rounded-full bg-red-600/20 scale-150 animate-ping" />
            <div className="absolute inset-0 rounded-full bg-red-600/10 scale-[2]" />
          </>
        )}
        <button
          onClick={handleSOS}
          disabled={!isIdle}
          className={`relative w-36 h-36 rounded-full font-black text-navy-900 text-3xl tracking-widest
            flex flex-col items-center justify-center gap-1 select-none
            transition-all duration-300 shadow-2xl
            ${isIdle ? 'bg-red-600 hover:bg-red-500 sos-btn-idle cursor-pointer' : ''}
            ${isActivating ? 'bg-red-700 sos-btn-active cursor-wait' : ''}
            ${isActive ? 'bg-red-800 sos-btn-active cursor-default' : ''}
          `}
          aria-label="SOS Emergency Button"
        >
          <AlertTriangle className={`w-8 h-8 ${isActivating ? 'animate-bounce' : ''}`} />
          <span className="text-2xl font-black">SOS</span>
          <span className="text-xs font-medium opacity-80">
            {isIdle ? 'TAP' : isActivating ? 'SENDING...' : 'ACTIVE'}
          </span>
        </button>
      </div>

      {/* Status text */}
      <div className="text-center">
        {isIdle && (
          <p className="text-navy-500 text-sm">Press to activate emergency response</p>
        )}
        {isActivating && (
          <p className="text-yellow-400 text-sm font-medium animate-pulse">
            Contacting emergency services...
          </p>
        )}
        {isActive && (
          <div className="space-y-1">
            <p className="text-green-400 text-sm font-semibold">Emergency activated!</p>
            <p className="text-navy-500 text-xs">Services notified • Help is on the way</p>
          </div>
        )}
      </div>

      {/* Emergency numbers */}
      <div className="flex gap-3 mt-2">
        {[
          { num: '112', label: 'Emergency' },
          { num: '108', label: 'Ambulance' },
          { num: '100', label: 'Police' },
        ].map(({ num, label }) => (
          <a
            key={num}
            href={`tel:${num}`}
            className="flex flex-col items-center gap-1 bg-white hover:bg-navy-100 border border-navy-200 rounded-xl px-4 py-2.5 transition-colors"
          >
            <Phone className="w-4 h-4 text-red-400" />
            <span className="text-navy-900 font-bold text-sm">{num}</span>
            <span className="text-navy-500 text-xs">{label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}


