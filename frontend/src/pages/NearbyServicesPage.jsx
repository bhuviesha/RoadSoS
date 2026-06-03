import React, { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/Sidebar'
import { Building2, Shield, HeartPulse, Truck, MapPin, RefreshCw, Phone, Navigation, Star, Clock, AlertTriangle, Wrench, Fuel, Pill, ChevronsRight } from 'lucide-react'
import UserAvatar from '../components/UserAvatar'
import { emergencyAPI } from '../services/api'
import useLocationName from '../hooks/useLocationName'

const TYPES = [
  { key: 'hospitals',      icon: Building2,     label: 'Hospitals',              color: '#3B82F6', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.2)'  },
  { key: 'ambulance',      icon: HeartPulse,    label: 'Ambulance Services',     color: '#22C55E', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.2)'   },
  { key: 'police',         icon: Shield,        label: 'Police Stations',        color: '#F59E0B', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)'  },
  { key: 'vehicle_rescue', icon: Truck,         label: 'Roadside & Recovery',    color: '#F97316', bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.2)'  },
  { key: 'towing',         icon: ChevronsRight, label: 'Towing Services',        color: '#A78BFA', bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
  { key: 'puncture_shops', icon: Wrench,        label: 'Puncture & Tyre Repair', color: '#FB923C', bg: 'rgba(251,146,60,0.1)',  border: 'rgba(251,146,60,0.2)'  },
  { key: 'fuel_stations',  icon: Fuel,          label: 'Fuel / Petrol Stations', color: '#34D399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)'  },
  { key: 'pharmacy',       icon: Pill,          label: 'Pharmacies & Medical',   color: '#F472B6', bg: 'rgba(244,114,182,0.1)', border: 'rgba(244,114,182,0.2)' },
]

function mapsUrl(item, userLocation) {
  const origin = userLocation
    ? `${userLocation.lat},${userLocation.lng}`
    : ''
  if (item.lat && item.lng && !(item.lat === 0 && item.lng === 0)) {
    const dest = `${item.lat},${item.lng}`
    return origin
      ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`
  }
  const query = encodeURIComponent(item.name + (item.vicinity ? ' ' + item.vicinity : ''))
  return origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${query}&travelmode=driving`
    : `https://www.google.com/maps/search/?api=1&query=${query}`
}

function ServiceCard({ item, type, userLocation }) {
  const Icon = type.icon
  const url = mapsUrl(item, userLocation)
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="rounded-xl p-4 flex flex-col gap-3 transition-all hover:-translate-y-0.5 hover:shadow-lg"
      style={{ background: '#1A2236', border: `1px solid ${type.border}`, textDecoration: 'none', display: 'flex', cursor: 'pointer' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = type.color}
      onMouseLeave={e => e.currentTarget.style.borderColor = type.border}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: type.bg }}>
          <Icon className="w-5 h-5" style={{ color: type.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-tight">{item.name}</p>
          {(item.vicinity || item.address) && (
            <p className="text-xs mt-0.5 truncate" style={{ color: '#6B8BAE' }}>{item.vicinity || item.address}</p>
          )}
        </div>
        {/* Google Maps icon hint */}
        <Navigation className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: type.color, opacity: 0.7 }} />
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <span className="flex items-center gap-1 text-xs font-bold" style={{ color: type.color }}>
          <Navigation className="w-3 h-3" />{item.distance}
        </span>
        {item.phone && (
          <a href={`tel:${item.phone}`}
            className="flex items-center gap-1 text-xs transition-colors hover:text-white"
            style={{ color: '#6B8BAE' }}
            onClick={e => e.stopPropagation()}>
            <Phone className="w-3 h-3" />{item.phone}
          </a>
        )}
        {item.rating > 0 && (
          <span className="flex items-center gap-0.5 text-xs text-yellow-400">
            <Star className="w-3 h-3 fill-yellow-400" />{item.rating}
          </span>
        )}
        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${item.open === false ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
          {item.open === false ? 'Closed' : 'Open 24/7'}
        </span>
      </div>
      <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: type.color, opacity: 0.8 }}>
        <Navigation className="w-3 h-3" /> Get Directions on Google Maps
      </div>
    </a>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-xl p-4 animate-pulse" style={{ background: '#1A2236', border: '1px solid #1F2C42' }}>
      <div className="flex gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl" style={{ background: '#1F2C42' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 rounded" style={{ background: '#1F2C42', width: '60%' }} />
          <div className="h-3 rounded" style={{ background: '#1F2C42', width: '80%' }} />
        </div>
      </div>
      <div className="h-3 rounded" style={{ background: '#1F2C42', width: '40%' }} />
    </div>
  )
}

export default function NearbyServicesPage() {
  const [location, setLocation] = useState(null)
  const [gpsDenied, setGpsDenied] = useState(false)
  const [gpsReal, setGpsReal] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(true)  // acquiring GPS
  const [services, setServices] = useState(null)
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const locationName = useLocationName(location)

  const fetchServices = useCallback(async (lat, lng) => {
    setLoading(true)
    try {
      const { data } = await emergencyAPI.nearbyServices(lat, lng)
      setServices(data)
      setSource(data.source)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      console.error('[NearbyServices] fetch failed:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsDenied(true)
      setGpsLoading(false)
      // No GPS at all — fall back to demo
      fetchServices(0, 0)
      return
    }

    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords
        console.log('[NearbyServices] GPS:', lat, lng)
        setLocation({ lat, lng })
        setGpsReal(true)
        setGpsDenied(false)
        setGpsLoading(false)
        // Fetch ONLY with real GPS — no demo pre-fetch
        fetchServices(lat, lng)
      },
      err => {
        console.warn('[NearbyServices] GPS denied:', err.message)
        setGpsDenied(true)
        setGpsLoading(false)
        // GPS unavailable — fall back to demo with warning
        fetchServices(0, 0)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  const handleRefresh = () => {
    if (gpsReal && location) {
      fetchServices(location.lat, location.lng)
    } else if (navigator.geolocation) {
      setGpsLoading(true)
      navigator.geolocation.getCurrentPosition(
        pos => {
          const { latitude: lat, longitude: lng } = pos.coords
          setLocation({ lat, lng })
          setGpsReal(true)
          setGpsDenied(false)
          setGpsLoading(false)
          fetchServices(lat, lng)
        },
        () => { setGpsLoading(false); fetchServices(0, 0) },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      )
    } else {
      fetchServices(0, 0)
    }
  }

  const totalCount = services ? Object.values(services).filter(Array.isArray).flat().length : 0

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
          style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)' }}>
              <Building2 className="w-4 h-4 text-orange-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-sm truncate">Nearby Emergency Services</h1>
              <p className="text-xs truncate" style={{ color: '#6B8BAE' }}>
                {gpsLoading
                  ? 'Acquiring your GPS location...'
                  : loading
                    ? 'Searching nearby services...'
                    : `${totalCount} services found${gpsReal ? ' · Near you' : ' · Demo area'}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0 ml-4">
            {lastUpdated && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: '#4B6180' }}>
                <Clock className="w-3 h-3" />
                {lastUpdated}
                {source && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                    style={{
                      background: source === 'azure_maps' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
                      color:      source === 'azure_maps' ? '#4ade80'              : '#fbbf24',
                    }}>
                    {source === 'azure_maps' ? 'Live' : 'Demo'}
                  </span>
                )}
              </span>
            )}
            <button onClick={handleRefresh} disabled={loading}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: '#1A2236', color: '#8AAAC8', border: '1px solid #1F2C42' }}>
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="border-l pl-4 flex-shrink-0" style={{ borderColor: '#1A2236' }}>
              <UserAvatar />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-5 pb-20 lg:pb-5">

          {/* Location / GPS status bar */}
          {gpsDenied ? (
            <div className="flex items-start gap-3 mb-5 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-yellow-400 text-xs font-semibold">Location access denied — showing demo services</p>
                <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
                  Allow location in your browser to see real services near you, then click Refresh.
                </p>
              </div>
            </div>
          ) : location ? (
            <div className="flex items-center gap-2 mb-5 text-xs px-3 py-2 rounded-lg w-fit"
              style={{ background: '#1A2236', color: '#8AAAC8' }}>
              <MapPin className="w-3 h-3 text-red-400" />
              {locationName
                ? <span className="font-medium" style={{ color: '#CBD5E1' }}>{locationName}</span>
                : <span>{location.lat.toFixed(5)}°N, {location.lng.toFixed(5)}°E</span>
              }
              <span className="ml-1 px-1.5 py-0.5 rounded text-[10px]"
                style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80' }}>
                GPS Live
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-5 text-xs px-3 py-2 rounded-lg w-fit"
              style={{ background: '#1A2236', color: '#6B8BAE' }}>
              <MapPin className="w-3 h-3 animate-pulse text-yellow-400" />
              Acquiring GPS...
            </div>
          )}

          {/* GPS acquiring state — before any data is loaded */}
          {gpsLoading && !services && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', gap: 16 }}>
              <div style={{ width: 56, height: 56, background: 'rgba(239,68,68,0.12)', border: '2px solid rgba(239,68,68,0.3)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin className="w-6 h-6 text-red-400 animate-pulse" />
              </div>
              <div style={{ textAlign: 'center' }}>
                <p className="text-white font-semibold text-sm mb-1">Acquiring your GPS location</p>
                <p className="text-xs" style={{ color: '#6B8BAE' }}>Finding real services near you — this takes a few seconds</p>
              </div>
              <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Service sections */}
          {!gpsLoading && <div className="space-y-8">
            {TYPES.map(type => {
              const items = services?.[type.key] || []
              const Icon = type.icon
              return (
                <div key={type.key}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: type.bg }}>
                      <Icon className="w-4 h-4" style={{ color: type.color }} />
                    </div>
                    <h2 className="text-white font-semibold text-sm">{type.label}</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full ml-auto" style={{ background: '#1A2236', color: '#6B8BAE' }}>
                      {loading ? '...' : `${items.length} found`}
                    </span>
                  </div>

                  {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                    </div>
                  ) : items.length === 0 ? (
                    <div className="rounded-xl p-6 text-center" style={{ background: '#111827', border: '1px solid #1A2236' }}>
                      <Icon className="w-8 h-8 mx-auto mb-2 opacity-30" style={{ color: type.color }} />
                      <p className="text-sm" style={{ color: '#4B6180' }}>No {type.label.toLowerCase()} found nearby</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {items.map((item, i) => <ServiceCard key={i} item={item} type={type} userLocation={location} />)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>}

        </div>
      </div>
    </div>
  )
}
