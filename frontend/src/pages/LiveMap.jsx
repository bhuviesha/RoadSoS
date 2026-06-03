import React, { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/Sidebar'
import MapView from '../components/MapView'
import NearbyServices from '../components/NearbyServices'
import { MapPin, RefreshCw, Navigation, Layers } from 'lucide-react'
import { emergencyAPI } from '../services/api'
import useLocationName from '../hooks/useLocationName'

export default function LiveMap() {
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [services, setServices] = useState(null)
  const [servicesLoading, setServicesLoading] = useState(false)
  const locationName = useLocationName(location)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLoading(false)
      return
    }
    const id = navigator.geolocation.watchPosition(
      pos => {
        console.log('[LiveMap] GPS:', pos.coords.latitude, pos.coords.longitude)
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) })
        setLoading(false)
      },
      err => {
        console.warn('[LiveMap] GPS denied:', err.message)
        setLoading(false)
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  const fetchServices = useCallback(async (loc) => {
    if (!loc) return
    setServicesLoading(true)
    try {
      const { data } = await emergencyAPI.nearbyServices(loc.lat, loc.lng)
      setServices(data)
    } catch { } finally { setServicesLoading(false) }
  }, [])

  useEffect(() => { if (location) fetchServices(location) }, [location?.lat?.toFixed(2), location?.lng?.toFixed(2)])

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
          style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600/20 border border-blue-600/30 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm">Live Map</h1>
              <p className="text-xs" style={{ color: '#6B8BAE' }}>Real-time location tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {location && (
              <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                style={{ background: '#1A2236', color: '#8AAAC8' }}>
                <Navigation className="w-3 h-3 text-green-400" />
                {locationName
                  ? <span className="font-medium" style={{ color: '#CBD5E1' }}>{locationName}</span>
                  : <span>{location.lat.toFixed(5)}°N, {location.lng.toFixed(5)}°E</span>
                }
                {location.accuracy && <span className="ml-1" style={{ color: '#4ade80' }}>±{Math.round(location.accuracy)}m</span>}
              </div>
            )}
            <button onClick={() => fetchServices(location)} disabled={servicesLoading}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: '#1A2236', color: '#8AAAC8', border: '1px solid #1F2C42' }}>
              <RefreshCw className={`w-3 h-3 ${servicesLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Map — takes most of the space */}
        <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
          <div className="flex-1 rounded-xl overflow-hidden" style={{ minHeight: 0 }}>
            <div className="card overflow-hidden h-full flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#1A2236' }}>
                <h2 className="text-white font-semibold text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-400" /> Live Location Map
                </h2>
                <div className="flex items-center gap-3 text-xs" style={{ color: '#6B8BAE' }}>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> You</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Hospital</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" /> Police</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> Ambulance</span>
                </div>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <MapView location={location} loading={loading} services={services} fullHeight />
              </div>
            </div>
          </div>

          {/* Services strip at bottom */}
          <div className="flex-shrink-0">
            <NearbyServices services={services} loading={servicesLoading} onRefresh={() => fetchServices(location)} />
          </div>
        </div>
      </div>
    </div>
  )
}
