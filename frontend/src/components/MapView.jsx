import React, { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import * as atlas from 'azure-maps-control'
import 'azure-maps-control/dist/atlas.min.css'

const AZURE_KEY = import.meta.env.VITE_AZURE_MAPS_KEY

const SERVICE_COLORS = {
  hospitals:      '#3b82f6',
  police:         '#f59e0b',
  ambulance:      '#22c55e',
  vehicle_rescue: '#a855f7',
}

function dotHtml(color, size = 13) {
  return `<div style="width:${size}px;height:${size}px;background:${color};border-radius:50%;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.5)"></div>`
}

function youHtml() {
  return '<div style="width:18px;height:18px;background:#dc2626;border-radius:50%;border:3px solid white;box-shadow:0 0 0 3px rgba(220,38,38,0.3),0 2px 6px rgba(0,0,0,0.5)"></div>'
}

export default function MapView({ location, loading, services, fullHeight = false }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const currentMarkerRef = useRef(null)
  const serviceMarkersRef = useRef([])
  const [ready, setReady] = useState(false)
  const [markerCount, setMarkerCount] = useState(0)
  const [mapError, setMapError] = useState(null)

  // Create map once when location is first available
  useEffect(() => {
    if (!location || loading || mapRef.current) return
    let mounted = true
    let map
    try {
      map = new atlas.Map(containerRef.current, {
        center: [location.lng, location.lat],
        zoom: 14,
        style: 'night',
        language: 'en-US',
        authOptions: {
          authType: 'subscriptionKey',
          subscriptionKey: AZURE_KEY,
        },
      })
    } catch (e) {
      console.error('[MapView] Failed to create map:', e)
      setMapError(e.message || 'Map failed to load')
      return
    }
    map.events.add('error', (e) => {
      console.error('[MapView] Atlas error:', e)
      if (mounted) setMapError('Map tile error — check Azure Maps key')
    })
    map.events.add('ready', () => {
      if (!mounted) return
      mapRef.current = map
      setReady(true)
    })
    return () => {
      mounted = false
      setReady(false)
      try { map.dispose() } catch (_) {}
      mapRef.current = null
    }
  }, [location, loading])

  // Update current-location marker and pan on GPS updates
  useEffect(() => {
    if (!ready || !location) return
    const map = mapRef.current
    if (!map) return
    if (currentMarkerRef.current) map.markers.remove(currentMarkerRef.current)
    const marker = new atlas.HtmlMarker({
      htmlContent: youHtml(),
      position: [location.lng, location.lat],
      popup: new atlas.Popup({
        content: `<div style="padding:6px 10px;font-family:sans-serif;font-size:12px"><strong>Your Location</strong><br>${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}</div>`,
        pixelOffset: [0, -12],
      }),
    })
    map.events.add('click', marker, () => marker.togglePopup())
    map.markers.add(marker)
    currentMarkerRef.current = marker
    map.setCamera({ center: [location.lng, location.lat], type: 'ease', duration: 300 })
  }, [location?.lat, location?.lng, ready])

  // Render service markers
  useEffect(() => {
    if (!ready || !services) return
    const map = mapRef.current
    if (!map) return
    serviceMarkersRef.current.forEach(m => map.markers.remove(m))
    serviceMarkersRef.current = []
    let count = 0
    Object.entries(services).forEach(([type, items]) => {
      if (!Array.isArray(items)) return
      const color = SERVICE_COLORS[type] || '#6b7280'
      items.forEach(item => {
        if (!item.lat || !item.lng || (item.lat === 0 && item.lng === 0)) return
        const content =
          `<div style="min-width:160px;padding:8px;font-family:sans-serif">` +
          `<strong style="font-size:13px">${item.name}</strong>` +
          (item.vicinity ? `<p style="margin:3px 0;color:#666;font-size:11px">${item.vicinity}</p>` : '') +
          `<div style="margin-top:5px;font-size:12px">` +
          `<span style="color:#dc2626;font-weight:600">${item.distance}</span>` +
          (item.phone ? `&nbsp;&nbsp;<span style="color:#555">📞 ${item.phone}</span>` : '') +
          `</div>` +
          (item.open != null
            ? `<div style="margin-top:3px;font-size:11px;color:${item.open ? '#22c55e' : '#ef4444'}">${item.open ? 'Open Now' : 'Closed'}</div>`
            : '') +
          `</div>`
        const marker = new atlas.HtmlMarker({
          htmlContent: dotHtml(color),
          position: [item.lng, item.lat],
          popup: new atlas.Popup({ content, pixelOffset: [0, -10] }),
        })
        map.events.add('click', marker, () => marker.togglePopup())
        map.markers.add(marker)
        serviceMarkersRef.current.push(marker)
        count++
      })
    })
    setMarkerCount(count)
  }, [services, ready])

  if (mapError) return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: '#1A2236' }}>
        <h2 className="text-white font-semibold flex items-center gap-2"><MapPin className="w-4 h-4 text-red-400" /> Live Map</h2>
      </div>
      <div className="h-56 md:h-72 flex items-center justify-center" style={{ background: '#111827' }}>
        <div className="flex flex-col items-center gap-2 text-center px-6">
          <MapPin className="w-8 h-8 text-yellow-400" />
          <p className="text-sm font-medium text-yellow-400">Map unavailable</p>
          <p className="text-xs" style={{ color: '#6B8BAE' }}>{mapError}</p>
        </div>
      </div>
    </div>
  )

  if (loading || !location) return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: '#1A2236' }}>
        <h2 className="text-white font-semibold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-red-400" /> Live Location
        </h2>
      </div>
      <div className="h-56 md:h-72 flex items-center justify-center" style={{ background: '#111827' }}>
        <div className="flex flex-col items-center gap-3 text-center px-6">
          {loading
            ? <>
                <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm" style={{ color: '#6B8BAE' }}>Requesting GPS location...</span>
              </>
            : <>
                <MapPin className="w-8 h-8" style={{ color: '#F59E0B' }} />
                <p className="text-sm font-medium" style={{ color: '#F59E0B' }}>Location not available</p>
                <p className="text-xs" style={{ color: '#6B8BAE' }}>Allow location access in your browser and click Retry GPS above</p>
              </>
          }
        </div>
      </div>
    </div>
  )

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-navy-700">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-red-400" /> Live Map
          {location && (
            <span className="text-xs text-navy-400 font-normal">
              {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </span>
          )}
        </h2>
        <div className="flex items-center gap-2">
          {markerCount > 0 && <span className="text-xs text-navy-400">{markerCount} markers</span>}
          <span className="flex items-center gap-1.5 text-xs text-green-400 font-medium">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Azure Maps
          </span>
        </div>
      </div>
      <div
        ref={containerRef}
        className={fullHeight ? 'w-full' : 'h-56 md:h-72 w-full'}
        style={fullHeight ? { flex: 1, minHeight: 0 } : {}}
      />
      <div className="flex gap-4 p-3 bg-navy-800 border-t border-navy-700 text-xs overflow-x-auto">
        <span className="flex items-center gap-1.5 text-navy-400 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> You
        </span>
        {Object.entries(SERVICE_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1.5 text-navy-400 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            {type.replace('_', ' ')}
          </span>
        ))}
        <span className="ml-auto text-navy-500 whitespace-nowrap">© Azure Maps</span>
      </div>
    </div>
  )
}
