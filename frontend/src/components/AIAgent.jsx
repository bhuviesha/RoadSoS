import React, { useState } from 'react'
import { Bot, Send, Loader2, Wrench, ChevronDown, ChevronRight } from 'lucide-react'
import { emergencyAPI } from '../services/api'

export default function AIAgent({ initialLocation }) {
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showTools, setShowTools] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResponse(null)
    try {
      const { data } = await emergencyAPI.aiAgent({
        description: query,
        latitude: initialLocation?.lat || 0,
        longitude: initialLocation?.lng || 0,
      })
      setResponse(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'AI Agent unavailable. Demo mode: Check if backend is running at localhost:8000')
    } finally {
      setLoading(false)
    }
  }

  const EXAMPLE_QUERIES = [
    'Bike accident with leg injury',
    'Car crash on highway, airbag deployed',
    'Person unconscious after collision',
  ]

  return (
    <div className="card flex flex-col">
      <div className="flex items-center gap-3 p-4 border-b">
        <div className="w-9 h-9 bg-purple-600/20 border border-purple-600/30 rounded-xl flex items-center justify-center">
          <Bot className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h2 className="text-white font-semibold text-sm">AI Emergency Agent</h2>
          <p className="text-navy-500 text-xs">Powered by Grok 4.3 + MCP Tools</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs text-green-400 font-medium">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          Ready
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Example queries */}
        {!response && !loading && (
          <div>
            <p className="text-navy-500 text-xs mb-2">Quick examples:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUERIES.map(q => (
                <button
                  key={q}
                  onClick={() => setQuery(q)}
                  className="text-xs bg-navy-700 hover:bg-navy-700 border border-navy-600 text-navy-400 px-3 py-1.5 rounded-full transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Describe the emergency (e.g. Bike accident with leg injury)..."
            className="input-field flex-1 text-sm"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="btn-primary flex items-center gap-2 px-4 flex-shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-navy-700/30 border border-navy-600 rounded-xl p-4">
            <div className="flex items-center gap-3 text-navy-400 text-sm mb-3">
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
              AI Agent is processing your emergency...
            </div>
            <div className="space-y-1.5">
              {['Analyzing situation', 'Finding nearby hospitals', 'Locating police stations', 'Notifying contacts'].map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-navy-500">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                  {step}...
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Response */}
        {response && (
          <div className="space-y-3 animate-[slideUp_0.4s_ease-out]">
            {/* Guidance */}
            <div className="bg-navy-700/30 border border-navy-600 rounded-xl p-4">
              <pre className="text-sm text-navy-300 whitespace-pre-wrap font-sans leading-relaxed">
                {response.guidance}
              </pre>
            </div>

            {/* Tool calls */}
            {response.tool_results?.length > 0 && (
              <div>
                <button
                  onClick={() => setShowTools(t => !t)}
                  className="flex items-center gap-2 text-xs text-navy-500 hover:text-navy-400 transition-colors"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  {response.tool_results.length} MCP tools called
                  {showTools ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </button>
                {showTools && (
                  <div className="mt-2 space-y-2">
                    {response.tool_results.map((tr, i) => (
                      <div key={i} className="bg-navy-700 border rounded-lg p-3 text-xs font-mono text-navy-500">
                        <span className="text-purple-400">{tr.tool}</span>
                        <pre className="mt-1 text-navy-500 overflow-auto max-h-20">
                          {JSON.stringify(tr.result, null, 2)}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Status badge */}
            <div className="flex items-center justify-between">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                response.status === 'success'
                  ? 'bg-green-500/20 border-green-500/30 text-green-400'
                  : response.status === 'demo'
                  ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400'
                  : 'bg-navy-500/20 border-navy-500/30 text-navy-500'
              }`}>
                {response.status === 'demo' ? '⚠ Demo Mode' : '✓ ' + (response.model || 'Completed')}
              </span>
              <button
                onClick={() => { setResponse(null); setQuery('') }}
                className="text-xs text-navy-500 hover:text-navy-500 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
