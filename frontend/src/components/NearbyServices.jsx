import React from 'react'
import { Building2, Shield, HeartPulse, Truck, RefreshCw, Star, MapPin, Wrench, Fuel, Pill, ChevronsRight } from 'lucide-react'

const TYPES = [
  { key: 'hospitals',      icon: Building2,     label: 'Hospital',        iconBg: '#DC2626' },
  { key: 'ambulance',      icon: HeartPulse,    label: 'Ambulance',       iconBg: '#EA580C' },
  { key: 'police',         icon: Shield,        label: 'Police Station',  iconBg: '#2563EB' },
  { key: 'vehicle_rescue', icon: Truck,         label: 'Roadside Help',   iconBg: '#D97706' },
  { key: 'towing',         icon: ChevronsRight, label: 'Towing',          iconBg: '#7C3AED' },
  { key: 'puncture_shops', icon: Wrench,        label: 'Puncture Shop',   iconBg: '#C2410C' },
  { key: 'fuel_stations',  icon: Fuel,          label: 'Fuel Station',    iconBg: '#059669' },
  { key: 'pharmacy',       icon: Pill,          label: 'Pharmacy',        iconBg: '#DB2777' },
]

function mapsUrl(item, userLocation) {
  const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : ''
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
      className="flex-shrink-0 w-44 rounded-xl p-4 flex flex-col gap-2.5 transition-all hover:scale-[1.02] hover:-translate-y-0.5"
      style={{ background: '#1A2236', border: '1px solid #1F2C42', textDecoration: 'none', display: 'flex' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#2A3C56'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#1F2C42'}>
      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: type.iconBg }}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-white font-semibold text-sm leading-tight line-clamp-1">{item.name}</p>
        {item.vicinity && <p className="text-xs mt-0.5 truncate" style={{ color: '#6B8BAE' }}>{item.vicinity}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-green-400">
          <MapPin className="w-3 h-3" />{item.distance}
        </span>
        {item.rating > 0 && (
          <span className="flex items-center gap-0.5 text-xs text-yellow-400">
            <Star className="w-3 h-3 fill-yellow-400" />{item.rating}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px]" style={{ color: '#6B8BAE' }}>{type.label}</span>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
          {item.open === false ? 'Closed' : item.open ? 'Open 24/7' : 'Available'}
        </span>
      </div>
      {item.phone && (
        <a href={`tel:${item.phone}`}
          className="text-[11px] font-semibold flex items-center gap-1 hover:text-white transition-colors"
          style={{ color: '#6B8BAE' }}
          onClick={e => e.stopPropagation()}>
          📞 {item.phone}
        </a>
      )}
      <span className="text-[10px] font-semibold flex items-center gap-1" style={{ color: '#4B6180' }}>
        <MapPin className="w-3 h-3" /> Tap for directions
      </span>
    </a>
  )
}

export default function NearbyServices({ services, loading, onRefresh, userLocation }) {
  return (
    <div className="rounded-xl" style={{ background: '#111827', border: '1px solid #1A2236' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#1A2236' }}>
        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
          <MapPin className="w-4 h-4 text-red-400" /> Nearby Services
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: '#6B8BAE' }}>Within 10 km</span>
          <button onClick={onRefresh} disabled={loading} className="transition-colors hover:text-white" style={{ color: '#6B8BAE' }}>
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? 'animate-spin' : '')} />
          </button>
        </div>
      </div>
      <div className="p-4 overflow-hidden">
        {loading ? (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex-shrink-0 w-44 h-44 rounded-xl animate-pulse" style={{ background: '#1A2236' }} />
            ))}
          </div>
        ) : !services ? (
          <div className="py-4 flex items-center gap-3">
            <div className="w-5 h-5 border-[3px] border-red-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            <p className="text-sm" style={{ color: '#6B8BAE' }}>Searching nearby services...</p>
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {TYPES.map(t => {
              const items = services?.[t.key] || []
              if (items.length === 0) return (
                <div key={t.key} className="flex-shrink-0 w-44 rounded-xl p-4 flex flex-col gap-2.5"
                  style={{ background: '#1A2236', border: '1px solid #1F2C42' }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center opacity-30" style={{ background: t.iconBg }}>
                    <t.icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs" style={{ color: '#4B6180' }}>No {t.label} found nearby</p>
                </div>
              )
              return items.slice(0, 1).map((item, i) => <ServiceCard key={t.key + i} item={item} type={t} userLocation={userLocation} />)
            })}
          </div>
        )}
      </div>
    </div>
  )
}
