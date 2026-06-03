import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import UserAvatar from '../components/UserAvatar'
import { Bot, Send, Loader2, Wrench, ChevronDown, ChevronRight, MapPin, Zap, AlertTriangle, CheckCircle, Radio, Building2 } from 'lucide-react'
import { emergencyAPI } from '../services/api'

const EXAMPLES = [
  { label: 'Bike Accident', query: 'Bike skid accident with leg injury on highway', icon: '🏍️' },
  { label: 'Car Crash', query: 'Car crash on highway, airbag deployed, chest pain', icon: '🚗' },
  { label: 'Unconscious Person', query: 'Person unconscious after collision, not responding', icon: '🚑' },
  { label: 'Head Injury', query: 'Fell from vehicle, severe head injury, bleeding', icon: '🩹' },
  { label: 'Multiple Vehicles', query: 'Multi-vehicle pile-up on expressway, 3 people injured', icon: '🚨' },
  { label: 'Pedestrian Hit', query: 'Pedestrian hit by car, unable to move legs', icon: '🚶' },
]

export default function AIAssistantPage() {
  const [location, setLocation] = useState(null)
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showTools, setShowTools] = useState(false)
  const [history, setHistory] = useState([])

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: 28.6139, lng: 77.209 }),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  const handleSubmit = async (e, overrideQuery) => {
    e?.preventDefault()
    const q = overrideQuery || query
    if (!q.trim()) return
    setLoading(true)
    setError('')
    setResponse(null)
    setShowTools(false)
    try {
      const { data } = await emergencyAPI.aiAgent({
        description: q,
        latitude: location?.lat || 0,
        longitude: location?.lng || 0,
      })
      setResponse(data)
      setHistory(h => [{ query: q, response: data, time: new Date().toLocaleTimeString() }, ...h.slice(0, 4)])
    } catch (err) {
      setError(err.response?.data?.detail || 'AI Agent unavailable. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const useExample = (q) => { setQuery(q); setResponse(null); setError('') }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
          style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-purple-600/20 border border-purple-600/30 rounded-lg flex items-center justify-center">
              <Bot className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm">AI Emergency Assistant</h1>
              <p className="text-xs" style={{ color: '#6B8BAE' }}>Powered by Grok 4.3 + MCP Tools</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {location && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                style={{ background: '#1A2236', color: '#8AAAC8' }}>
                <MapPin className="w-3 h-3 text-red-400" />
                {location.lat.toFixed(4)}°N, {location.lng.toFixed(4)}°E
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs font-medium text-green-400">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Ready
            </div>
            <div className="border-l pl-4 flex-shrink-0" style={{ borderColor: '#1A2236' }}>
              <UserAvatar />
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-hidden flex gap-0">

          {/* Left: input + response */}
          <div className="flex-1 flex flex-col overflow-hidden p-4 md:p-5 pb-20 lg:pb-5 gap-4">

            {/* Example queries */}
            {!response && !loading && (
              <div>
                <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: '#6B8BAE' }}>Quick Emergency Scenarios</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EXAMPLES.map(({ label, query: q, icon }) => (
                    <button key={label} onClick={() => useExample(q)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all hover:-translate-y-0.5"
                      style={{ background: '#111827', border: '1px solid #1F2C42', color: '#8AAAC8' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(168,85,247,0.4)'; e.currentTarget.style.color = 'white' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#1F2C42'; e.currentTarget.style.color = '#8AAAC8' }}>
                      <span className="text-base">{icon}</span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex gap-2 flex-shrink-0">
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Describe the emergency... e.g. Bike accident with leg injury"
                className="input-field flex-1 text-sm" disabled={loading} />
              <button type="submit" disabled={loading || !query.trim()} className="btn-primary flex items-center gap-2 px-5 flex-shrink-0">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? 'Analyzing...' : 'Send'}
              </button>
            </form>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl p-4">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="card p-5 flex-shrink-0">
                <div className="flex items-center gap-3 mb-4">
                  <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                  <span className="text-white text-sm font-medium">AI Agent analyzing emergency...</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    { icon: MapPin, label: 'Getting live location', color: 'text-blue-400' },
                    { icon: Building2 ?? Bot, label: 'Finding nearest hospital', color: 'text-purple-400' },
                    { icon: Radio, label: 'Alerting emergency services', color: 'text-red-400' },
                    { icon: Zap, label: 'Generating first-aid guidance', color: 'text-yellow-400' },
                  ].map(({ icon: Icon, label, color }, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse"
                          style={{ animationDelay: `${i * 0.25}s` }} />
                      </div>
                      <span style={{ color: '#6B8BAE' }}>{label}...</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Response */}
            {response && (
              <div className="flex-1 overflow-y-auto space-y-4">
                {/* Guidance */}
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Bot className="w-4 h-4 text-purple-400" />
                    <h3 className="text-white font-semibold text-sm">AI Emergency Response</h3>
                    <span className={`ml-auto text-xs px-2.5 py-0.5 rounded-full border font-medium ${response.status === 'success' ? 'bg-green-500/20 border-green-500/30 text-green-400' : response.status === 'demo' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' : 'bg-blue-500/20 border-blue-500/30 text-blue-400'}`}>
                      {response.status === 'demo' ? '⚠ Demo Mode' : response.status === 'success' ? `✓ ${response.model || 'Grok 4.3'}` : '✓ Completed'}
                    </span>
                  </div>
                  <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed" style={{ color: '#A8C2D8' }}>
                    {response.guidance}
                  </pre>
                </div>

                {/* MCP tool results */}
                {response.tool_results?.length > 0 && (
                  <div className="card p-4">
                    <button onClick={() => setShowTools(t => !t)}
                      className="flex items-center gap-2 text-sm w-full text-left"
                      style={{ color: '#8AAAC8' }}>
                      <Wrench className="w-4 h-4 text-purple-400" />
                      <span className="font-medium">{response.tool_results.length} MCP Tools Called</span>
                      <div className="ml-auto flex gap-1">
                        {response.tool_results.map((tr, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(168,85,247,0.15)', color: '#C084FC' }}>
                            {(tr.tool || '').replace('find_', '').replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                      {showTools ? <ChevronDown className="w-4 h-4 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                    </button>
                    {showTools && (
                      <div className="mt-3 space-y-2">
                        {response.tool_results.map((tr, i) => (
                          <div key={i} className="rounded-lg p-3 text-xs font-mono overflow-auto"
                            style={{ background: '#0B0F1E', border: '1px solid #1A2236' }}>
                            <span className="text-purple-400 font-bold">{tr.tool}()</span>
                            <pre className="mt-1.5 max-h-24 overflow-auto" style={{ color: '#6B8BAE' }}>
                              {JSON.stringify(tr.result, null, 2)}
                            </pre>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button onClick={() => { setResponse(null); setQuery('') }}
                  className="text-xs flex items-center gap-1.5 transition-colors"
                  style={{ color: '#4B6180' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#8AAAC8'}
                  onMouseLeave={e => e.currentTarget.style.color = '#4B6180'}>
                  <CheckCircle className="w-3.5 h-3.5" /> Clear — Ask another question
                </button>
              </div>
            )}
          </div>

          {/* Right: history panel — hidden on mobile */}
          {history.length > 0 && (
            <div className="hidden xl:flex w-72 border-l flex-shrink-0 flex-col overflow-hidden"
              style={{ borderColor: '#1A2236', background: '#0D1220' }}>
              <div className="px-4 py-3 border-b flex-shrink-0" style={{ borderColor: '#1A2236' }}>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#6B8BAE' }}>
                  Recent Queries
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {history.map((h, i) => (
                  <button key={i} onClick={() => { setQuery(h.query); setResponse(h.response); setError('') }}
                    className="w-full text-left rounded-xl p-3 text-xs transition-colors"
                    style={{ background: '#111827', border: '1px solid #1A2236' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#1A2236'}>
                    <p className="font-medium mb-1 leading-tight line-clamp-2" style={{ color: '#8AAAC8' }}>{h.query}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px]" style={{ color: '#4B6180' }}>{h.time}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${h.response.status === 'success' ? 'text-green-400' : 'text-yellow-400'}`}>
                        {h.response.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
