import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import UserAvatar from '../components/UserAvatar'
import { ToastProvider, useToast } from '../components/Toast'
import {
  MapPin, Radio, AlertTriangle, CheckCircle, Loader2,
  ChevronLeft, Phone, Building2, Shield, User, Users,
} from 'lucide-react'
import { emergencyAPI, contactsAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import useLocationName from '../hooks/useLocationName'

const SEVERITIES = [
  { key: 'Low',      color: '#22C55E', bg: 'rgba(34,197,94,0.15)',   border: 'rgba(34,197,94,0.4)'   },
  { key: 'Medium',   color: '#F59E0B', bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.4)'  },
  { key: 'High',     color: '#F97316', bg: 'rgba(249,115,22,0.15)',  border: 'rgba(249,115,22,0.4)'  },
  { key: 'Critical', color: '#EF4444', bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.4)'   },
]

function buildSteps(role, details) {
  const steps = [
    { id: 'gps',       label: 'GPS Location Locked',            icon: MapPin,        color: '#60A5FA' },
    { id: 'severity',  label: `Severity: ${details.severity}`,  icon: AlertTriangle, color: '#F59E0B' },
    { id: 'ambulance', label: 'Contacting Ambulance (108)',      icon: Phone,         color: '#4ADE80' },
    { id: 'hospital',  label: 'Locating Nearest Hospital',       icon: Building2,     color: '#C084FC' },
  ]
  if (details.needs_police) {
    steps.push({ id: 'police', label: 'Alerting Police Station', icon: Shield, color: '#FBBF24' })
  }
  if (role === 'victim') {
    steps.push({ id: 'contact', label: 'Notifying Emergency Contact', icon: Users, color: '#34D399' })
  }
  steps.push({ id: 'ai', label: 'Generating AI Guidance', icon: Radio, color: '#F87171' })
  return steps
}

function SOSContent() {
  const toast = useToast()
  const { user } = useAuth()
  const [stage, setStage] = useState('select_role') // select_role | collect_details | activating | active
  const [role, setRole] = useState(null)
  const [location, setLocation] = useState(null)
  const locationName = useLocationName(location)
  const [details, setDetails] = useState({
    description: '',
    has_injuries: false,
    injuries_desc: '',
    severity: 'Medium',
    needs_police: false,
  })
  const [completedSteps, setCompletedSteps] = useState([])
  const [currentStep, setCurrentStep] = useState(null)
  const [sosResponse, setSosResponse] = useState(null)
  const [nearestHospital, setNearestHospital] = useState(null)
  const [contactCount, setContactCount] = useState(0)
  const [alerting, setAlerting] = useState(false)        // immediate alert in progress
  const [immediateAlert, setImmediateAlert] = useState(null) // results of victim-alert

  useEffect(() => {
    contactsAPI.list().then(r => setContactCount(r.data.length)).catch(() => {})
  }, [])

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: 28.6139, lng: 77.209 }),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  // Auto-enable police for High/Critical
  useEffect(() => {
    if (details.severity === 'High' || details.severity === 'Critical') {
      setDetails(d => ({ ...d, needs_police: true }))
    }
  }, [details.severity])

  // Get a fresh GPS fix — tries getCurrentPosition first, falls back to existing location
  const getFreshLocation = () => new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(location || { lat: 0, lng: 0 })
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(location || { lat: 0, lng: 0 }),  // fall back to whatever we have
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    )
  })

  const selectRole = async (r) => {
    setRole(r)
    setStage('collect_details')   // switch stage immediately

    if (r === 'victim') {
      setAlerting(true)
      try {
        const gps = await getFreshLocation()
        if (gps.lat !== 0 || gps.lng !== 0) setLocation(gps)

        const { data } = await emergencyAPI.victimAlert({
          latitude:      gps.lat,
          longitude:     gps.lng,
          location_name: locationName || '',
        })
        setImmediateAlert(data)
        toast(
          `Alerts sent! ${data.emails_sent} email${data.emails_sent !== 1 ? 's' : ''} delivered to your contacts.`,
          'success', 6000
        )
      } catch (err) {
        console.error('[VictimAlert] Failed:', err)
        toast('Alert failed — ensure contacts have email addresses saved.', 'error', 5000)
      } finally {
        setAlerting(false)
      }
    }
  }

  const markStep = (id) => new Promise(resolve => {
    setCurrentStep(id)
    setTimeout(() => { setCompletedSteps(s => [...s, id]); setCurrentStep(null); resolve() }, 700)
  })

  const activateSOS = async () => {
    setStage('activating')
    setCompletedSteps([])

    try {
      await markStep('gps')
      await markStep('severity')

      const sosPromise = emergencyAPI.sos({
        latitude:      location?.lat || 0,
        longitude:     location?.lng || 0,
        description:   details.description + (details.has_injuries && details.injuries_desc ? `. Injuries: ${details.injuries_desc}` : ''),
        role,
        severity:      details.severity,
        injuries:      details.has_injuries ? details.injuries_desc : '',
        needs_police:  details.needs_police,
        location_name: locationName || '',   // pre-resolved by hook
      })

      await markStep('ambulance')
      await markStep('hospital')
      if (details.needs_police) await markStep('police')
      if (role === 'victim') await markStep('contact')
      await markStep('ai')

      const { data } = await sosPromise
      setSosResponse(data)
      const hosp = data.ai_response?.tool_results?.find(t => t.tool === 'find_nearby_hospital')
      const hospital = hosp?.result?.hospitals?.[0] || null
      if (hospital) setNearestHospital(hospital)

      // Persist SOS active state so Dashboard Emergency Status panel shows "Active"
      localStorage.setItem('roadsos_sos_active', JSON.stringify({
        active: true,
        timestamp: Date.now(),
        severity: details.severity,
        hospital,
      }))

      setStage('active')
      toast('Emergency services notified! Help is on the way.', 'success', 8000)
    } catch (err) {
      console.error('[SOS] Failed:', err)
      setStage('collect_details')
      toast('SOS failed — please call 112 directly!', 'error', 8000)
    }
  }

  const reset = () => {
    setStage('select_role')
    setRole(null)
    setImmediateAlert(null)
    setAlerting(false)
    setDetails({ description: '', has_injuries: false, injuries_desc: '', severity: 'Medium', needs_police: false })
    setCompletedSteps([])
    setCurrentStep(null)
    setSosResponse(null)
    setNearestHospital(null)
    localStorage.removeItem('roadsos_sos_active')
  }

  const steps = buildSteps(role, details)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0B0F1E' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid #1A2236', background: '#0B0F1E', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 32, height: 32, background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Radio size={16} color="#EF4444" />
            </div>
            <div>
              <h1 style={{ color: 'white', fontWeight: 700, fontSize: 14, margin: 0 }}>SOS Emergency</h1>
              <p style={{ color: '#6B8BAE', fontSize: 12, margin: 0 }}>
                {stage === 'select_role' ? 'Who needs help?' : stage === 'collect_details' ? `${role === 'victim' ? 'Victim' : 'Helper'} mode — fill in details` : stage === 'activating' ? 'Activating...' : 'Emergency Active'}
              </p>
            </div>
          </div>
          {location && (
            <div className="hidden sm:flex" style={{ alignItems: 'center', gap: 6, fontSize: 12, padding: '6px 12px', borderRadius: 100, background: '#1A2236', color: '#8AAAC8' }}>
              <MapPin size={12} color="#EF4444" />
              {locationName || `${location.lat.toFixed(4)}N, ${location.lng.toFixed(4)}E`}
            </div>
          )}
          <div className="border-l pl-4 flex-shrink-0" style={{ borderColor: '#1A2236' }}>
            <UserAvatar />
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 lg:pb-6">

          {/* ── STAGE 1: Role selection ── */}
          {stage === 'select_role' && (
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <h2 style={{ color: 'white', fontSize: 22, fontWeight: 900, margin: '0 0 8px' }}>Who needs emergency help?</h2>
                <p style={{ color: '#6B8BAE', fontSize: 14, margin: 0 }}>Select your role to tailor the emergency response</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Victim */}
                <button onClick={() => selectRole('victim')} disabled={alerting}
                  style={{ background: '#111827', border: '2px solid rgba(239,68,68,0.3)', borderRadius: 20, padding: '32px 20px', cursor: alerting ? 'wait' : 'pointer', transition: 'all 0.2s', textAlign: 'left', opacity: alerting ? 0.8 : 1 }}
                  onMouseEnter={e => { if (!alerting) { e.currentTarget.style.borderColor = '#EF4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.07)' }}}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; e.currentTarget.style.background = '#111827' }}>
                  <div style={{ width: 56, height: 56, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    {alerting ? <Loader2 size={26} color="#EF4444" style={{ animation: 'spin 1s linear infinite' }} /> : <User size={26} color="#EF4444" />}
                  </div>
                  <p style={{ color: 'white', fontWeight: 800, fontSize: 16, margin: '0 0 8px' }}>
                    {alerting ? 'GETTING LOCATION & ALERTING...' : 'I AM THE VICTIM'}
                  </p>
                  <p style={{ color: '#6B8BAE', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                    {alerting ? 'Acquiring GPS and sending location to your emergency contacts...' : 'You were in the accident. Instantly alerts your contacts, hospital, and police.'}
                  </p>
                  {contactCount > 0 ? (
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 8, padding: '6px 10px' }}>
                      <CheckCircle size={12} color="#4ADE80" />
                      <span style={{ color: '#4ADE80', fontSize: 11, fontWeight: 600 }}>{contactCount} contact{contactCount !== 1 ? 's' : ''} will be notified</span>
                    </div>
                  ) : (
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, padding: '6px 10px' }}>
                      <AlertTriangle size={12} color="#F59E0B" />
                      <span style={{ color: '#F59E0B', fontSize: 11 }}>No contacts saved — add some in Contacts tab</span>
                    </div>
                  )}
                </button>

                {/* Helper */}
                <button onClick={() => selectRole('helper')}
                  style={{ background: '#111827', border: '2px solid rgba(96,165,250,0.3)', borderRadius: 20, padding: '32px 20px', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#60A5FA'; e.currentTarget.style.background = 'rgba(96,165,250,0.07)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(96,165,250,0.3)'; e.currentTarget.style.background = '#111827' }}>
                  <div style={{ width: 56, height: 56, background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.4)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <Users size={26} color="#60A5FA" />
                  </div>
                  <p style={{ color: 'white', fontWeight: 800, fontSize: 16, margin: '0 0 8px' }}>REPORTING FOR SOMEONE</p>
                  <p style={{ color: '#6B8BAE', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                    You found or witnessed the accident. Alerts ambulance, hospital, and police on their behalf.
                  </p>
                  <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 8, padding: '6px 10px' }}>
                    <Shield size={12} color="#60A5FA" />
                    <span style={{ color: '#60A5FA', fontSize: 11 }}>Emergency services only</span>
                  </div>
                </button>
              </div>

              {/* Quick call buttons */}
              <div style={{ marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center' }}>
                {[{ num: '112', label: 'Emergency' }, { num: '108', label: 'Ambulance' }, { num: '100', label: 'Police' }].map(({ num, label }) => (
                  <a key={num} href={`tel:${num}`}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: '#1A2236', border: '1px solid #1F2C42', borderRadius: 12, padding: '10px 20px', textDecoration: 'none' }}>
                    <Phone size={14} color="#EF4444" />
                    <span style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>{num}</span>
                    <span style={{ color: '#6B8BAE', fontSize: 11 }}>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ── STAGE 2a: Victim confirmed — alert box only ── */}
          {stage === 'collect_details' && role === 'victim' && (
            <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Alerting spinner (while GPS + email fires) */}
              {alerting && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '14px 18px' }}>
                  <Loader2 size={16} color="#EF4444" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                  <span style={{ color: '#FCA5A5', fontSize: 14 }}>Acquiring GPS and sending alerts to your contacts...</span>
                </div>
              )}

              {/* Alert confirmation box */}
              {immediateAlert && (
                <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 16, padding: '20px 24px' }}>
                  <p style={{ color: '#4ADE80', fontWeight: 800, fontSize: 14, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle size={16} /> Immediate Alerts Sent
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(immediateAlert.email_results || []).map((r, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                        {r.status === 'sent' ? <CheckCircle size={13} color="#4ADE80" /> : <AlertTriangle size={13} color="#F59E0B" />}
                        <span style={{ color: 'white', fontWeight: 600 }}>{(immediateAlert.contacts || []).find(c => c.email === r.email)?.name || r.email}</span>
                        <span style={{ color: '#6B8BAE', fontSize: 11 }}>{r.email}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: r.status === 'sent' ? '#4ADE80' : '#F59E0B' }}>
                          {r.status === 'sent' ? '✉ Email sent' : '✗ Failed'}
                        </span>
                      </div>
                    ))}
                    {immediateAlert.nearest_hospital && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                        <CheckCircle size={13} color="#C084FC" />
                        <Building2 size={13} color="#C084FC" />
                        <span style={{ color: 'white', fontWeight: 600 }}>{immediateAlert.nearest_hospital.name}</span>
                        <span style={{ color: '#6B8BAE', fontSize: 11 }}>{immediateAlert.nearest_hospital.distance}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: '#C084FC' }}>Nearest Hospital</span>
                      </div>
                    )}
                    {immediateAlert.nearest_police && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                        <CheckCircle size={13} color="#FBBF24" />
                        <Shield size={13} color="#FBBF24" />
                        <span style={{ color: 'white', fontWeight: 600 }}>{immediateAlert.nearest_police.name}</span>
                        <span style={{ color: '#6B8BAE', fontSize: 11 }}>{immediateAlert.nearest_police.distance}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: '#FBBF24' }}>Police Station</span>
                      </div>
                    )}
                    {immediateAlert.emails_sent === 0 && !(immediateAlert.contacts || []).length && (
                      <p style={{ color: '#F59E0B', fontSize: 12, margin: 0 }}>No emergency contacts saved — add contacts with emails in the Contacts tab.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Quick call buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                {[{ num: '112', label: 'Emergency' }, { num: '108', label: 'Ambulance' }, { num: '100', label: 'Police' }].map(({ num, label }) => (
                  <a key={num} href={`tel:${num}`}
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: '#1A2236', border: '1px solid #1F2C42', borderRadius: 12, padding: '12px 0', textDecoration: 'none' }}>
                    <Phone size={14} color="#EF4444" />
                    <span style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>{num}</span>
                    <span style={{ color: '#6B8BAE', fontSize: 11 }}>{label}</span>
                  </a>
                ))}
              </div>

              {/* Reset */}
              <button onClick={reset}
                style={{ background: 'none', border: '1px solid #1F2C42', borderRadius: 12, padding: '12px 0', color: '#4B6180', fontSize: 14, cursor: 'pointer', width: '100%' }}>
                ← New Emergency
              </button>
            </div>
          )}

          {/* ── STAGE 2b: Helper details form ── */}
          {stage === 'collect_details' && role === 'helper' && (
            <div style={{ maxWidth: 580, margin: '0 auto' }}>

              {/* Back + role badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <button onClick={() => setStage('select_role')} style={{ background: '#1A2236', border: '1px solid #1F2C42', borderRadius: 8, padding: '6px 12px', color: '#8AAAC8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <ChevronLeft size={15} /> Back
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 100, background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.3)' }}>
                  <Users size={13} color="#60A5FA" />
                  <span style={{ color: '#60A5FA', fontSize: 12, fontWeight: 700 }}>HELPER MODE</span>
                </div>
              </div>

              <div style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 20, padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>

                {/* Description */}
                <div>
                  <label style={{ color: '#8AAAC8', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>What happened? *</label>
                  <textarea
                    value={details.description}
                    onChange={e => setDetails(d => ({ ...d, description: e.target.value }))}
                    placeholder="Describe what you witnessed or found..."
                    rows={3}
                    style={{ width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42', borderRadius: 10, padding: '12px 14px', color: 'white', fontSize: 14, outline: 'none', resize: 'none', boxSizing: 'border-box', lineHeight: 1.6 }}
                    onFocus={e => e.target.style.borderColor = '#DC2626'}
                    onBlur={e => e.target.style.borderColor = '#1F2C42'}
                  />
                </div>

                {/* Injuries */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: details.has_injuries ? 10 : 0 }}>
                    <label style={{ color: '#8AAAC8', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Are there injuries?</label>
                    <button type="button"
                      onClick={() => setDetails(d => ({ ...d, has_injuries: !d.has_injuries, injuries_desc: '' }))}
                      style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', transition: 'background 0.2s', background: details.has_injuries ? '#DC2626' : '#1F2C42', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: 3, left: details.has_injuries ? 23 : 3, width: 18, height: 18, background: 'white', borderRadius: '50%', transition: 'left 0.2s' }} />
                    </button>
                  </div>
                  {details.has_injuries && (
                    <input value={details.injuries_desc}
                      onChange={e => setDetails(d => ({ ...d, injuries_desc: e.target.value }))}
                      placeholder="Describe injuries..."
                      style={{ width: '100%', background: '#0B0F1E', border: '1px solid #DC2626', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                  )}
                </div>

                {/* Severity */}
                <div>
                  <label style={{ color: '#8AAAC8', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>Severity Level</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {SEVERITIES.map(({ key, color, bg, border }) => (
                      <button key={key} type="button"
                        onClick={() => setDetails(d => ({ ...d, severity: key }))}
                        style={{ padding: '10px 0', borderRadius: 10, border: `2px solid ${details.severity === key ? border : '#1F2C42'}`, background: details.severity === key ? bg : 'transparent', color: details.severity === key ? color : '#4B6180', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s' }}>
                        {key}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Police */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <label style={{ color: '#8AAAC8', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', display: 'block' }}>Alert Police?</label>
                    <p style={{ color: '#4B6180', fontSize: 12, margin: '2px 0 0' }}>Auto-enabled for High/Critical</p>
                  </div>
                  <button type="button"
                    onClick={() => setDetails(d => ({ ...d, needs_police: !d.needs_police }))}
                    style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', transition: 'background 0.2s', background: details.needs_police ? '#2563EB' : '#1F2C42', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 3, left: details.needs_police ? 23 : 3, width: 18, height: 18, background: 'white', borderRadius: '50%', transition: 'left 0.2s' }} />
                  </button>
                </div>

                {/* GPS status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid #1F2C42', borderRadius: 10 }}>
                  <MapPin size={14} color="#EF4444" />
                  <span style={{ color: '#6B8BAE', fontSize: 13 }}>
                    {location ? `GPS locked: ${locationName || `${location.lat.toFixed(5)}N, ${location.lng.toFixed(5)}E`}` : 'Acquiring GPS...'}
                  </span>
                  {location && <CheckCircle size={14} color="#4ADE80" style={{ marginLeft: 'auto' }} />}
                </div>

                {/* SOS button */}
                <button onClick={activateSOS} disabled={!details.description.trim()}
                  style={{ width: '100%', padding: '18px 0', borderRadius: 14, border: 'none', cursor: details.description.trim() ? 'pointer' : 'not-allowed', background: details.description.trim() ? 'linear-gradient(135deg,#DC2626,#991B1B)' : '#1F2C42', color: 'white', fontWeight: 900, fontSize: 18, letterSpacing: 2, boxShadow: details.description.trim() ? '0 0 40px rgba(220,38,38,0.4)' : 'none', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <Radio size={20} />
                  SEND SOS EMERGENCY
                </button>
              </div>
            </div>
          )}

          {/* ── STAGE 3: Activating ── */}
          {stage === 'activating' && (
            <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
              <div style={{ marginBottom: 32 }}>
                <div style={{ width: 80, height: 80, background: 'rgba(220,38,38,0.15)', border: '2px solid rgba(220,38,38,0.4)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Loader2 size={36} color="#EF4444" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
                <h2 style={{ color: 'white', fontWeight: 800, fontSize: 18, margin: '0 0 6px' }}>Activating Emergency Response</h2>
                <p style={{ color: '#6B8BAE', fontSize: 14, margin: 0 }}>Please stay calm and keep your phone close</p>
              </div>

              <div style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 16, padding: 20, textAlign: 'left' }}>
                {steps.map(step => {
                  const done = completedSteps.includes(step.id)
                  const active = currentStep === step.id
                  const Icon = step.icon
                  return (
                    <div key={step.id} style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '12px 10px', borderRadius: 10, marginBottom: 4,
                      background: done ? `${step.color}12` : active ? 'rgba(255,255,255,0.04)' : 'transparent',
                      transition: 'all 0.3s',
                    }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? `${step.color}20` : '#1A2236' }}>
                        {done
                          ? <CheckCircle size={17} color={step.color} />
                          : active
                            ? <Loader2 size={17} color={step.color} style={{ animation: 'spin 1s linear infinite' }} />
                            : <Icon size={17} color="#3A4C64" />
                        }
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: done ? 'white' : active ? '#CBD5E1' : '#3A4C64', flex: 1 }}>
                        {step.label}
                      </span>
                      {done && <CheckCircle size={14} color={step.color} style={{ flexShrink: 0 }} />}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── STAGE 4: Active ── */}
          {stage === 'active' && (
            <div style={{ maxWidth: 580, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Success banner */}
              <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 16, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 44, height: 44, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CheckCircle size={22} color="#4ADE80" />
                </div>
                <div>
                  <p style={{ color: '#4ADE80', fontWeight: 800, fontSize: 16, margin: '0 0 2px' }}>Emergency Activated!</p>
                  <p style={{ color: '#6B8BAE', fontSize: 13, margin: 0 }}>
                    {role === 'victim' ? 'Ambulance, hospital, police' : 'Emergency services'}
                    {sosResponse?.emergency_contact_notified ? ' & your emergency contact' : ''}
                    {' '}have been notified.
                  </p>
                </div>
              </div>

              {/* Role + Severity summary */}
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1, background: '#111827', border: '1px solid #1A2236', borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ color: '#6B8BAE', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 4px' }}>Role</p>
                  <p style={{ color: 'white', fontWeight: 700, fontSize: 14, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {role === 'victim' ? <><User size={14} color="#EF4444" /> Victim</> : <><Users size={14} color="#60A5FA" /> Helper</>}
                  </p>
                </div>
                <div style={{ flex: 1, background: '#111827', border: '1px solid #1A2236', borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ color: '#6B8BAE', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 4px' }}>Severity</p>
                  <p style={{ color: SEVERITIES.find(s => s.key === details.severity)?.color || 'white', fontWeight: 700, fontSize: 14, margin: 0 }}>{details.severity}</p>
                </div>
              </div>

              {/* Emergency contacts status (victim only) */}
              {role === 'victim' && (
                <div style={{ background: '#111827', border: `1px solid ${sosResponse?.contacts_notified > 0 ? 'rgba(34,197,94,0.3)' : 'rgba(245,158,11,0.3)'}`, borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ color: '#6B8BAE', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 10px' }}>
                    Emergency Contacts ({sosResponse?.contacts_notified || 0} Notified)
                  </p>
                  {sosResponse?.contacts_notified > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {(sosResponse.emergency_contacts || []).map((c, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <CheckCircle size={14} color="#4ADE80" />
                          <span style={{ color: 'white', fontWeight: 600, fontSize: 13 }}>{c.name}</span>
                          <span style={{ color: '#6B8BAE', fontSize: 12 }}>{c.phone}</span>
                          {c.email && (
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 100, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#4ADE80' }}>
                              ✉ Email sent
                            </span>
                          )}
                        </div>
                      ))}
                      {sosResponse.emails_sent > 0 && (
                        <p style={{ color: '#4ADE80', fontSize: 12, marginTop: 4 }}>
                          ✉ {sosResponse.emails_sent} email alert{sosResponse.emails_sent !== 1 ? 's' : ''} sent via Azure Communication Services
                        </p>
                      )}
                    </div>
                  ) : (
                    <p style={{ color: '#F59E0B', fontSize: 13, margin: 0 }}>No contacts saved — add them in the Contacts tab</p>
                  )}
                </div>
              )}

              {/* Nearest hospital */}
              {nearestHospital && (
                <div style={{ background: '#111827', border: '1px solid rgba(192,132,252,0.3)', borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ color: '#6B8BAE', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 8px' }}>Nearest Hospital Found</p>
                  <p style={{ color: 'white', fontWeight: 700, fontSize: 15, margin: '0 0 4px' }}>{nearestHospital.name}</p>
                  <p style={{ color: '#8AAAC8', fontSize: 13, margin: '0 0 6px' }}>{nearestHospital.address || nearestHospital.vicinity || ''}</p>
                  <div style={{ display: 'flex', gap: 14, fontSize: 13 }}>
                    <span style={{ color: '#EF4444', fontWeight: 700 }}>{nearestHospital.distance}</span>
                    {nearestHospital.phone && <span style={{ color: '#6B8BAE' }}>{nearestHospital.phone}</span>}
                  </div>
                </div>
              )}

              {/* AI guidance */}
              {sosResponse?.ai_response?.guidance && (
                <div style={{ background: '#111827', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ color: '#6B8BAE', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 12px' }}>AI Emergency Guidance</p>
                  <pre style={{ fontSize: 13, color: '#A8C2D8', whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.7, margin: 0 }}>
                    {sosResponse.ai_response.guidance}
                  </pre>
                </div>
              )}

              {/* Quick calls */}
              <div style={{ display: 'flex', gap: 10 }}>
                {[{ num: '112', label: 'Emergency' }, { num: '108', label: 'Ambulance' }, { num: '100', label: 'Police' }].map(({ num, label }) => (
                  <a key={num} href={`tel:${num}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: '#1A2236', border: '1px solid #1F2C42', borderRadius: 12, padding: '12px 0', textDecoration: 'none' }}>
                    <Phone size={14} color="#EF4444" />
                    <span style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>{num}</span>
                    <span style={{ color: '#6B8BAE', fontSize: 11 }}>{label}</span>
                  </a>
                ))}
              </div>

              {/* Reset */}
              <button onClick={reset} style={{ background: 'none', border: '1px solid #1F2C42', borderRadius: 12, padding: '12px 0', color: '#4B6180', fontSize: 14, cursor: 'pointer', width: '100%' }}>
                ← New Emergency
              </button>
            </div>
          )}

        </main>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

export default function SOSPage() {
  return <ToastProvider><SOSContent /></ToastProvider>
}
