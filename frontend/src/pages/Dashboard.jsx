import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin, Building2, AlertTriangle, Radio, CheckCircle,
  Share2, PhoneCall, Shield, Wind, Droplets,
  Bot, FileText, CloudRain
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import MapView from '../components/MapView'
import NearbyServices from '../components/NearbyServices'
import UserAvatar from '../components/UserAvatar'
import { ToastProvider } from '../components/Toast'
import { emergencyAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import useLocationName from '../hooks/useLocationName'

const CARD = { background: '#111827', border: '1px solid #1A2236', borderRadius: '0.75rem' }

/* ─── Emergency banner ─────────────────────────────────────── */
function EmergencyBanner({ onCancel }) {
  return (
    <div className="flex items-center gap-4 px-5 py-3 border-b flex-shrink-0"
      style={{ background: 'rgba(220,38,38,0.12)', borderColor: 'rgba(220,38,38,0.25)' }}>
      <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
        <AlertTriangle className="w-4 h-4 text-white animate-pulse" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm">Emergency Active</p>
        <p className="text-xs" style={{ color: '#fca5a5' }}>Help is on the way. Stay calm and follow the guidance.</p>
      </div>
      <div className="flex items-center gap-2 bg-red-600 text-white text-xs font-bold px-4 py-1.5 rounded-full animate-pulse">
        <Radio className="w-3 h-3" /> SOS Active
      </div>
      <button onClick={onCancel}
        className="text-xs border text-red-400 hover:bg-red-600/20 px-3 py-1.5 rounded-lg transition-colors"
        style={{ borderColor: 'rgba(220,38,38,0.4)' }}>
        Cancel SOS
      </button>
    </div>
  )
}

/* ─── Top header ───────────────────────────────────────────── */
function TopHeader({ location, gpsReal }) {
  const locationName = useLocationName(location)
  return (
    <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
      style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-white font-bold text-sm">Emergency Dashboard</h1>
          <p className="text-xs" style={{ color: '#6B8BAE' }}>Real-time road safety monitoring</p>
        </div>
        {location && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
            style={{ background: '#1A2236', color: '#8AAAC8' }}>
            <MapPin className="w-3 h-3" style={{ color: gpsReal ? '#4ade80' : '#f59e0b' }} />
            {locationName
              ? <span className="font-medium" style={{ color: '#CBD5E1' }}>{locationName}</span>
              : <span>{location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E</span>
            }
            {location.accuracy
              ? <span className="ml-1.5 text-[10px]" style={{ color: '#4ade80' }}>±{Math.round(location.accuracy)}m</span>
              : gpsReal === false && <span className="ml-1.5 text-[10px]" style={{ color: '#f59e0b' }}>Demo location — allow GPS</span>
            }
          </div>
        )}
      </div>
      <div className="border-l pl-4 flex-shrink-0" style={{ borderColor: '#1A2236' }}>
        <UserAvatar />
      </div>
    </div>
  )
}

/* ─── Emergency status panel ───────────────────────────────── */
function EmergencyStatusPanel({ sosActive, nearestHospital, onCancel }) {
  const steps = [
    { icon: Radio,       label: 'SOS Triggered',    sub: 'Emergency alert sent',          color: 'text-red-400' },
    { icon: MapPin,      label: 'Location Captured', sub: 'Live location is tracking',     color: 'text-blue-400' },
    { icon: Building2,   label: 'Help Found',        sub: nearestHospital ? `Nearest hospital is ${nearestHospital.distance}` : 'Locating nearest help', color: 'text-purple-400' },
  ]
  return (
    <div style={CARD} className="p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400" /> Emergency Status
        </h3>
        <span className={"text-xs px-2 py-0.5 rounded-full border " +
          (sosActive ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'border-transparent')}
          style={sosActive ? {} : { background: '#1A2236', color: '#6B8BAE' }}>
          {sosActive ? '● Active' : 'Standby'}
        </span>
      </div>
      <div className="space-y-1.5">
        {steps.map((s, i) => {
          const Icon = s.icon
          return (
            <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg"
              style={{ background: sosActive ? 'rgba(255,255,255,0.03)' : 'transparent' }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: sosActive ? 'rgba(34,197,94,0.15)' : '#1A2236' }}>
                {sosActive
                  ? <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  : <Icon className={"w-3.5 h-3.5 " + s.color} style={{ opacity: 0.4 }} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium" style={{ color: sosActive ? 'white' : '#4B5563' }}>{s.label}</p>
                <p className="text-[11px] mt-0.5" style={{ color: '#6B8BAE' }}>{s.sub}</p>
              </div>
            </div>
          )
        })}
      </div>
      {sosActive && (
        <button onClick={onCancel}
          className="w-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-lg transition-colors mt-1">
          Cancel SOS
        </button>
      )}
    </div>
  )
}

/* ─── Quick actions panel ──────────────────────────────────── */
function QuickActionsPanel({ location, locationName }) {
  const navigate = useNavigate()
  const [shareLabel, setShareLabel] = useState('Share Live Location')

  const shareLocation = async () => {
    if (!location) return
    const { lat, lng } = location
    const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`
    const address = locationName || `${lat.toFixed(5)}°N, ${lng.toFixed(5)}°E`
    const shareText =
      `🚨 RoadSOS — Live Location\n\n` +
      `📍 ${address}\n` +
      `🗺️ Open in Maps: ${mapsUrl}\n\n` +
      `Sent via RoadSOS Emergency App`

    if (navigator.share) {
      try {
        await navigator.share({ title: '🚨 RoadSOS Live Location', text: shareText, url: mapsUrl })
      } catch (_) { /* user cancelled */ }
    } else {
      // Desktop fallback — copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText)
        setShareLabel('Copied to clipboard!')
        setTimeout(() => setShareLabel('Share Live Location'), 2500)
      } catch (_) {
        // Last resort — open maps in new tab
        window.open(mapsUrl, '_blank')
      }
    }
  }

  const actions = [
    { icon: Share2,    label: shareLabel,              cls: 'text-green-400',  bg: 'rgba(34,197,94,0.15)',  action: shareLocation },
    { icon: PhoneCall, label: 'Call Ambulance (108)',   cls: 'text-red-400',    bg: 'rgba(220,38,38,0.15)',  action: () => { window.location.href = 'tel:108' } },
    { icon: Shield,    label: 'Call Police (100)',      cls: 'text-blue-400',   bg: 'rgba(37,99,235,0.15)',  action: () => { window.location.href = 'tel:100' } },
    { icon: FileText,  label: 'View Incident History',  cls: 'text-purple-400', bg: 'rgba(147,51,234,0.15)', action: () => navigate('/report') },
  ]

  return (
    <div style={CARD} className="p-4">
      <h3 className="text-white font-semibold text-sm mb-3">Quick Actions</h3>
      <div className="space-y-2">
        {actions.map(({ icon: Icon, label, cls, bg, action }) => (
          <button key={label} onClick={action}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:opacity-90"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
              <Icon className={"w-3.5 h-3.5 " + cls} />
            </div>
            <span className={cls}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─── Weather panel ─────────────────────────────────────────── */
function WeatherPanel() {
  return (
    <div style={CARD} className="p-4">
      <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
        <CloudRain className="w-4 h-4 text-blue-400" /> Weather
      </h3>
      {/* Temperature row */}
      <div className="flex items-center gap-3 mb-3">
        <span style={{ fontSize: 36, lineHeight: 1 }}>⛅</span>
        <div>
          <p className="text-white font-bold" style={{ fontSize: 28, lineHeight: 1 }}>32°C</p>
          <p className="text-xs mt-1" style={{ color: '#8AAAC8' }}>Partly Cloudy</p>
        </div>
      </div>
      {/* Stats row */}
      <div className="flex items-center gap-4 pt-3 border-t" style={{ borderColor: '#1A2236' }}>
        <div className="flex items-center gap-1.5">
          <Droplets className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-medium" style={{ color: '#8AAAC8' }}>60% Humidity</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-medium" style={{ color: '#8AAAC8' }}>12 km/h Wind</span>
        </div>
      </div>
    </div>
  )
}

/* ─── Footer bar ────────────────────────────────────────────── */
function FooterBar() {
  const items = [
    { icon: MapPin,        label: 'Real-time Tracking',  sub: 'Live GPS location' },
    { icon: Bot,           label: 'AI Powered Guidance', sub: 'Smart emergency assistance' },
    { icon: Building2,     label: 'Nearby Services',     sub: 'Find help near you' },
    { icon: AlertTriangle, label: 'Instant Alerts',      sub: 'Notify in seconds' },
  ]
  return (
    <div className="hidden lg:flex items-center border-t px-5 py-2 flex-shrink-0 gap-8 overflow-x-auto"
      style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
      <p className="text-xs whitespace-nowrap flex-shrink-0" style={{ color: '#6B8BAE' }}>
        <span className="font-bold" style={{ color: '#8AAAC8' }}>RoadSOS</span> – Saving Lives, One Click at a Time
      </p>
      {items.map(({ icon: Icon, label, sub }) => (
        <div key={label} className="flex items-center gap-2 flex-shrink-0">
          <div className="w-6 h-6 bg-red-600/20 rounded-full flex items-center justify-center">
            <Icon className="w-3 h-3 text-red-400" />
          </div>
          <div>
            <p className="text-white text-[11px] font-medium">{label}</p>
            <p className="text-[10px]" style={{ color: '#6B8BAE' }}>{sub}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ─── Main Dashboard ────────────────────────────────────────── */
function DashboardContent() {
  const { user } = useAuth()
  const [location, setLocation] = useState(null)
  const locationName = useLocationName(location)
  const [locationLoading, setLocationLoading] = useState(true)
  const [services, setServices] = useState(null)
  const [servicesLoading, setServicesLoading] = useState(false)
  const [sosActive, setSosActive] = useState(false)
  const [nearestHospital, setNearestHospital] = useState(null)

  // Read SOS state from localStorage (set by SOSPage when activated)
  useEffect(() => {
    const raw = localStorage.getItem('roadsos_sos_active')
    if (!raw) return
    try {
      const data = JSON.parse(raw)
      // Only treat as active if triggered within last 4 hours
      if (data.active && Date.now() - data.timestamp < 4 * 60 * 60 * 1000) {
        setSosActive(true)
        if (data.hospital) setNearestHospital(data.hospital)
      } else {
        localStorage.removeItem('roadsos_sos_active')
      }
    } catch { localStorage.removeItem('roadsos_sos_active') }
  }, [])
  const [gpsReal, setGpsReal] = useState(null)
  const [gpsDenied, setGpsDenied] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [manualError, setManualError] = useState('')

  const startGPS = useCallback(() => {
    if (!navigator.geolocation) { setGpsDenied(true); setLocationLoading(false); return }
    setLocationLoading(true)
    setGpsDenied(false)
    const id = navigator.geolocation.watchPosition(
      pos => {
        console.log('[GPS] Real location:', pos.coords.latitude, pos.coords.longitude, '±', pos.coords.accuracy, 'm')
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) })
        setLocationLoading(false)
        setGpsReal(true)
        setGpsDenied(false)
      },
      err => {
        console.warn('[GPS] Error:', err.code, err.message)
        setLocationLoading(false)
        setGpsReal(false)
        setGpsDenied(true)
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
    return id
  }, [])

  useEffect(() => {
    const id = startGPS()
    return () => { if (id) navigator.geolocation.clearWatch(id) }
  }, [])

  const applyManualLocation = () => {
    const parts = manualInput.trim().split(/[\s,]+/)
    if (parts.length < 2) { setManualError('Enter as: latitude, longitude  e.g. 12.9716, 77.5946'); return }
    const lat = parseFloat(parts[0]), lng = parseFloat(parts[1])
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setManualError('Invalid coordinates. Try e.g. 12.9716, 77.5946')
      return
    }
    setManualError('')
    setLocation({ lat, lng, accuracy: null })
    setGpsReal(false)
    setGpsDenied(false)
    console.log('[GPS] Manual location set:', lat, lng)
  }

  const fetchServices = useCallback(async (loc) => {
    if (!loc) return
    setServicesLoading(true)
    try {
      const { data } = await emergencyAPI.nearbyServices(loc.lat, loc.lng)
      console.log("[Dashboard] Nearby services loaded:", Object.keys(data).join(", "), "| source:", data.source)
      setServices(data)
      const h = data?.hospitals?.[0]
      if (h) setNearestHospital(h)
    } catch (err) {
      console.error('[Dashboard] Failed to fetch nearby services:', err.message)
    } finally { setServicesLoading(false) }
  }, [])

  const locKey = location ? (location.lat.toFixed(2) + ',' + location.lng.toFixed(2)) : null
  useEffect(() => {
    if (!location) return
    const t = setTimeout(() => fetchServices(location), 300)
    return () => clearTimeout(t)
  }, [locKey])

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {sosActive && <EmergencyBanner onCancel={() => { setSosActive(false); localStorage.removeItem('roadsos_sos_active') }} />}
        <TopHeader location={location} gpsReal={gpsReal} />

        {/* GPS denied banner */}
        {gpsDenied && (
          <div className="flex items-start gap-3 px-5 py-3 border-b flex-shrink-0"
            style={{ background: 'rgba(245,158,11,0.08)', borderColor: 'rgba(245,158,11,0.2)' }}>
            <MapPin className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-yellow-400 text-xs font-semibold">Location access denied — hospitals shown are not near you</p>
              <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
                To fix: click the 🔒 lock icon in your browser address bar → Location → Allow → then click Retry.
                Or enter your coordinates manually below.
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <input
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && applyManualLocation()}
                  placeholder="Enter lat, lng  e.g. 12.9716, 77.5946"
                  className="text-xs px-3 py-1.5 rounded-lg flex-1 min-w-48"
                  style={{ background: '#1A2236', border: '1px solid #1F2C42', color: 'white', outline: 'none' }}
                />
                <button onClick={applyManualLocation}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium flex-shrink-0"
                  style={{ background: 'rgba(245,158,11,0.15)', color: '#FBBF24', border: '1px solid rgba(245,158,11,0.3)' }}>
                  Use These Coords
                </button>
                <button onClick={() => { setGpsDenied(false); startGPS() }}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium flex-shrink-0"
                  style={{ background: 'rgba(34,197,94,0.15)', color: '#4ADE80', border: '1px solid rgba(34,197,94,0.3)' }}>
                  Retry GPS
                </button>
              </div>
              {manualError && <p className="text-red-400 text-xs mt-1">{manualError}</p>}
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-3 md:p-4 pb-20 lg:pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left 2 columns */}
            <div className="col-span-1 lg:col-span-2 space-y-4 min-w-0">
              <MapView location={location} loading={locationLoading} services={services} />
              <NearbyServices services={services} loading={servicesLoading} onRefresh={() => fetchServices(location)} userLocation={location} />
            </div>
            {/* Right column */}
            <div className="col-span-1 space-y-4 min-w-0">
              <EmergencyStatusPanel sosActive={sosActive} nearestHospital={nearestHospital} onCancel={() => { setSosActive(false); localStorage.removeItem('roadsos_sos_active') }} />
              <QuickActionsPanel location={location} locationName={locationName} />
              <WeatherPanel />
            </div>
          </div>
        </main>
        <FooterBar />
      </div>
    </div>
  )
}

export default function Dashboard() {
  return <ToastProvider><DashboardContent /></ToastProvider>
}
