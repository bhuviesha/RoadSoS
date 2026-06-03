﻿import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import UserAvatar from '../components/UserAvatar'
import { ToastProvider, useToast } from '../components/Toast'
import {
  MapPin, FileText, Trash2, Loader2, Clock,
  ChevronDown, ChevronUp, Radio, Users, AlertTriangle,
} from 'lucide-react'
import { reportsAPI } from '../services/api'
import { formatDate, severityColor, severityBg, statusColor } from '../utils/helpers'

// Parse role tag from stored description
function parseReport(report) {
  const desc = report.description || ''
  if (desc.startsWith('[VICTIM SOS]')) {
    return { role: 'victim', display: desc.replace('[VICTIM SOS]', '').trim() }
  }
  if (desc.startsWith('[HELPER REPORT]')) {
    return { role: 'helper', display: desc.replace('[HELPER REPORT]', '').trim() }
  }
  return { role: null, display: desc }
}

function RoleBadge({ role }) {
  if (!role) return null
  const isVictim = role === 'victim'
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 100, letterSpacing: 0.5,
      background: isVictim ? 'rgba(239,68,68,0.12)' : 'rgba(96,165,250,0.12)',
      border: `1px solid ${isVictim ? 'rgba(239,68,68,0.3)' : 'rgba(96,165,250,0.3)'}`,
      color: isVictim ? '#FCA5A5' : '#93C5FD',
    }}>
      {isVictim ? 'ðŸš¨ VICTIM SOS' : 'ðŸ‘¥ HELPER REPORT'}
    </span>
  )
}

function ReportCard({ report, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const { role, display } = parseReport(report)

  const handleDelete = async () => {
    if (!window.confirm('Remove this incident report?')) return
    setDeleting(true)
    await onDelete(report.id)
    setDeleting(false)
  }

  return (
    <div style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 14, overflow: 'hidden', transition: 'border-color 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#2A3C56'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#1A2236'}>

      {/* Main row */}
      <div style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        {/* Icon */}
        <div style={{ width: 38, height: 38, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: role === 'victim' ? 'rgba(239,68,68,0.12)' : role === 'helper' ? 'rgba(96,165,250,0.12)' : 'rgba(107,114,128,0.12)' }}>
          {role === 'victim' ? <Radio size={16} color="#EF4444" />
            : role === 'helper' ? <Users size={16} color="#60A5FA" />
            : <FileText size={16} color="#9CA3AF" />}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Badges row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <RoleBadge role={role} />
            <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${severityBg(report.severity)} ${severityColor(report.severity)}`}>
              {report.severity}
            </span>
            <span className={`text-xs font-medium ${statusColor(report.status)}`}>
              {report.status}
            </span>
          </div>

          {/* Description */}
          <p style={{ color: 'white', fontSize: 14, fontWeight: 500, lineHeight: 1.5, margin: '0 0 6px', whiteSpace: 'pre-line' }}>
            {display}
          </p>

          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            {report.location_name && (
              <span style={{ color: '#6B8BAE', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                <MapPin size={11} /> {report.location_name}
              </span>
            )}
            <span style={{ color: '#6B8BAE', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {formatDate(report.created_at)}
            </span>
          </div>
        </div>

        {/* Right controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {report.ai_guidance && (
            <button onClick={() => setExpanded(e => !e)}
              title={expanded ? 'Hide AI guidance' : 'Show AI guidance'}
              style={{ width: 32, height: 32, background: expanded ? 'rgba(168,85,247,0.15)' : '#1A2236', border: `1px solid ${expanded ? 'rgba(168,85,247,0.3)' : '#1F2C42'}`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: expanded ? '#C084FC' : '#6B8BAE' }}>
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          <button onClick={handleDelete} disabled={deleting}
            title="Delete report"
            style={{ width: 32, height: 32, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#EF4444' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
            {deleting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Trash2 size={14} />}
          </button>
        </div>
      </div>

      {/* AI Guidance expandable */}
      {expanded && report.ai_guidance && (
        <div style={{ borderTop: '1px solid #1A2236', padding: '14px 18px', background: 'rgba(168,85,247,0.04)' }}>
          <p style={{ color: '#A78BFA', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
            AI Emergency Guidance
          </p>
          <pre style={{ color: '#A8C2D8', fontSize: 12, whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.7, margin: 0 }}>
            {report.ai_guidance}
          </pre>
        </div>
      )}
    </div>
  )
}

function AlertsContent() {
  const toast = useToast()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchReports() }, [])

  const fetchReports = async () => {
    try {
      const { data } = await reportsAPI.list()
      setReports(data)
    } catch {
      toast('Failed to load reports', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await reportsAPI.delete(id)
      setReports(r => r.filter(x => x.id !== id))
      toast('Report removed', 'success')
    } catch {
      toast('Failed to delete report', 'error')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
          style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
          <div>
            <h1 className="text-white font-bold text-sm">My Alerts</h1>
            <p className="text-xs" style={{ color: '#6B8BAE' }}>Incident history — auto-logged from every SOS you trigger</p>
          </div>
          <div className="border-l pl-4 flex-shrink-0" style={{ borderColor: '#1A2236' }}>
            <UserAvatar />
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-5 pb-20 lg:pb-5">
          <div className="max-w-2xl mx-auto space-y-5">

            {/* Title row */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Incident History</h2>
                <p className="text-sm mt-0.5" style={{ color: '#6B8BAE' }}>
                  {loading ? '...' : `${reports.length} incident${reports.length !== 1 ? 's' : ''} recorded`}
                </p>
              </div>
            </div>

            {/* Info banner */}
            <div style={{ display: 'flex', gap: 10, background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 12, padding: '12px 16px' }}>
              <AlertTriangle size={15} color="#60A5FA" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ color: '#8AAAC8', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                Reports are created automatically each time you press <strong style={{ color: 'white' }}>SOS</strong>. They include your AI emergency guidance and can be reviewed or deleted here.
              </p>
            </div>

            {/* Content */}
            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-red-500" />
              </div>
            ) : reports.length === 0 ? (
              <div style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 16, padding: '48px 24px', textAlign: 'center' }}>
                <div style={{ width: 60, height: 60, background: 'rgba(107,114,128,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <FileText size={26} color="#4B6180" />
                </div>
                <p style={{ color: 'white', fontWeight: 600, fontSize: 16, margin: '0 0 8px' }}>No incidents recorded yet</p>
                <p style={{ color: '#6B8BAE', fontSize: 14, margin: 0, lineHeight: 1.6 }}>
                  Reports are automatically created every time<br />you trigger the SOS button.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map(report => (
                  <ReportCard key={report.id} report={report} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

export default function AccidentReport() {
  return <ToastProvider><AlertsContent /></ToastProvider>
}

