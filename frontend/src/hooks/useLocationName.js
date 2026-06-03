import { useState, useEffect } from 'react'

const AZURE_KEY = import.meta.env.VITE_AZURE_MAPS_KEY

// Build the most specific readable label from an Azure Maps address object
function buildAzureLabel(addr) {
  if (!addr) return ''

  const street   = addr.streetName || ''
  const sub      = addr.municipalitySubdivision || ''
  const city     = addr.municipality || addr.localName || ''
  const state    = addr.countrySubdivision || ''

  const parts = []
  if (street) parts.push(street)
  if (sub && sub !== city) parts.push(sub)
  if (city) parts.push(city)

  if (parts.length >= 2) return parts.join(', ')

  // Fallback: freeformAddress stripped of 6-digit postal code and trailing state
  if (addr.freeformAddress) {
    return addr.freeformAddress
      .replace(/\b\d{5,6}\b/g, '')      // remove postal codes
      .replace(new RegExp(`,?\\s*${state}\\s*$`), '') // remove trailing state
      .replace(/,\s*,/g, ',')
      .replace(/,\s*$/,'')
      .trim()
  }

  return city || state || ''
}

// Build label from Nominatim response
function buildNominatimLabel(addr) {
  if (!addr) return ''

  const road         = addr.road || addr.pedestrian || addr.path || ''
  const suburb       = addr.suburb || addr.neighbourhood || addr.quarter || ''
  const city         = addr.city || addr.town || addr.village || addr.county || ''
  const state        = addr.state || ''

  const parts = []
  if (road) parts.push(road)
  if (suburb && suburb !== city) parts.push(suburb)
  if (city) parts.push(city)

  if (parts.length >= 2) return parts.join(', ')
  if (city) return state ? `${city}, ${state}` : city
  return addr.display_name?.split(',').slice(0, 3).join(',').trim() || ''
}

export default function useLocationName(location) {
  const [name, setName] = useState('')

  // Cache key rounds to ~110m precision
  const cacheKey = location
    ? `${location.lat.toFixed(3)},${location.lng.toFixed(3)}`
    : null

  useEffect(() => {
    if (!cacheKey) return
    const [lat, lng] = cacheKey.split(',')
    const controller = new AbortController()

    async function resolve() {
      // ── 1. Try Azure Maps (has key and gives road-level data) ──
      if (AZURE_KEY) {
        try {
          const url =
            `https://atlas.microsoft.com/search/address/reverse/json` +
            `?api-version=1.0&subscription-key=${AZURE_KEY}` +
            `&query=${lat},${lng}&language=en-US`
          const r = await fetch(url, { signal: controller.signal })
          const data = await r.json()
          const label = buildAzureLabel(data?.addresses?.[0]?.address)
          if (label) { setName(label); return }
        } catch (e) {
          if (e.name === 'AbortError') return
          // fall through to Nominatim
        }
      }

      // ── 2. Nominatim (OpenStreetMap) — free, no key needed ──
      try {
        const url =
          `https://nominatim.openstreetmap.org/reverse` +
          `?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`
        const r = await fetch(url, {
          signal: controller.signal,
          headers: { 'Accept-Language': 'en', 'User-Agent': 'RoadSOS/1.0' },
        })
        const data = await r.json()
        const label = buildNominatimLabel(data?.address)
        if (label) setName(label)
      } catch (e) {
        if (e.name !== 'AbortError') console.warn('[useLocationName] Nominatim failed:', e)
      }
    }

    resolve()
    return () => controller.abort()
  }, [cacheKey])

  return name
}
