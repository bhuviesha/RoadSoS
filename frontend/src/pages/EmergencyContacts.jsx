import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import UserAvatar from '../components/UserAvatar'
import { ToastProvider, useToast } from '../components/Toast'
import { Plus, Phone, Trash2, Edit3, Save, X, Loader2, Users, User, Mail } from 'lucide-react'
import { contactsAPI } from '../services/api'

const RELATIONSHIPS = ['Family', 'Friend', 'Guardian', 'Doctor', 'Colleague', 'Other']

const REL_COLORS = {
  Family:    { bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.3)',   text: '#FCA5A5' },
  Friend:    { bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.3)',  text: '#93C5FD' },
  Guardian:  { bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.3)', text: '#D8B4FE' },
  Doctor:    { bg: 'rgba(34,197,94,0.12)',  border: 'rgba(34,197,94,0.3)',  text: '#86EFAC' },
  Colleague: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', text: '#FCD34D' },
  Other:     { bg: 'rgba(107,114,128,0.12)',border: 'rgba(107,114,128,0.3)',text: '#D1D5DB' },
}

const EMPTY_FORM = { name: '', phone: '', relationship: 'Family', email: '' }

function ContactsContent() {
  const toast = useToast()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => { fetchContacts() }, [])

  const fetchContacts = async () => {
    try {
      const { data } = await contactsAPI.list()
      setContacts(data)
    } catch {
      toast('Failed to load contacts', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async e => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) return
    setSaving(true)
    try {
      if (editId) {
        const { data } = await contactsAPI.update(editId, form)
        setContacts(c => c.map(x => x.id === editId ? data : x))
        toast('Contact updated', 'success')
      } else {
        const { data } = await contactsAPI.create(form)
        setContacts(c => [...c, data])
        toast('Contact added', 'success')
      }
      resetForm()
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to save contact', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this emergency contact?')) return
    setDeletingId(id)
    try {
      await contactsAPI.delete(id)
      setContacts(c => c.filter(x => x.id !== id))
      toast('Contact removed', 'success')
    } catch {
      toast('Failed to delete contact', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const startEdit = (c) => {
    setForm({ name: c.name, phone: c.phone, relationship: c.relationship, email: c.email || '' })
    setEditId(c.id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(false)
  }

  const relStyle = (rel) => REL_COLORS[rel] || REL_COLORS.Other

  return (
    <div className="flex h-screen bg-navy-900 overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
          style={{ background: '#0B0F1E', borderColor: '#1A2236' }}>
          <div>
            <h1 className="text-white font-bold text-sm">Emergency Contacts</h1>
            <p className="text-xs" style={{ color: '#6B8BAE' }}>Notified automatically when you trigger SOS as a victim</p>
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
                <h2 className="text-xl font-bold text-white">My Contacts</h2>
                <p className="text-sm mt-0.5" style={{ color: '#6B8BAE' }}>
                  {loading ? '...' : `${contacts.length} contact${contacts.length !== 1 ? 's' : ''} saved`}
                </p>
              </div>
              <button
                onClick={() => { resetForm(); setShowForm(true) }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
                style={{ background: '#DC2626', color: 'white' }}
                onMouseEnter={e => e.currentTarget.style.background = '#B91C1C'}
                onMouseLeave={e => e.currentTarget.style.background = '#DC2626'}>
                <Plus className="w-4 h-4" /> Add Contact
              </button>
            </div>

            {/* Add / Edit form */}
            {showForm && (
              <div style={{ background: '#111827', border: '1px solid rgba(220,38,38,0.3)', borderRadius: 16, padding: 24 }}>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-semibold flex items-center gap-2">
                    <User className="w-4 h-4 text-red-400" />
                    {editId ? 'Edit Contact' : 'Add New Contact'}
                  </h3>
                  <button onClick={resetForm} style={{ color: '#6B8BAE', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#6B8BAE' }}>Full Name *</label>
                      <input
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. Priya Sharma"
                        required
                        style={{ width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#DC2626'}
                        onBlur={e => e.target.style.borderColor = '#1F2C42'}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#6B8BAE' }}>Phone Number *</label>
                      <input
                        value={form.phone}
                        onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        required
                        type="tel"
                        style={{ width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#DC2626'}
                        onBlur={e => e.target.style.borderColor = '#1F2C42'}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#6B8BAE' }}>Relationship</label>
                    <div className="flex flex-wrap gap-2">
                      {RELATIONSHIPS.map(r => {
                        const s = relStyle(r)
                        const active = form.relationship === r
                        return (
                          <button key={r} type="button"
                            onClick={() => setForm(f => ({ ...f, relationship: r }))}
                            style={{
                              padding: '6px 14px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                              background: active ? s.bg : 'transparent',
                              border: `1px solid ${active ? s.border : '#1F2C42'}`,
                              color: active ? s.text : '#4B6180',
                            }}>
                            {r}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Email field */}
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#6B8BAE' }}>
                      Email Address <span style={{ color: '#4B6180', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional — for email alerts)</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={14} color="#4B6180" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        placeholder="contact@email.com"
                        type="email"
                        style={{ width: '100%', background: '#0B0F1E', border: '1px solid #1F2C42', borderRadius: 10, padding: '10px 14px 10px 36px', color: 'white', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#DC2626'}
                        onBlur={e => e.target.style.borderColor = '#1F2C42'}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button type="submit" disabled={saving}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors"
                      style={{ background: saving ? '#7F1D1D' : '#DC2626', color: 'white', border: 'none', cursor: saving ? 'wait' : 'pointer' }}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {saving ? 'Saving...' : editId ? 'Update Contact' : 'Save Contact'}
                    </button>
                    <button type="button" onClick={resetForm}
                      style={{ padding: '10px 18px', borderRadius: 8, background: '#1A2236', border: '1px solid #1F2C42', color: '#8AAAC8', cursor: 'pointer', fontSize: 14 }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Contact list */}
            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-red-500" />
              </div>
            ) : contacts.length === 0 ? (
              <div style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 16, padding: '48px 24px', textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, background: 'rgba(107,114,128,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Users className="w-8 h-8" style={{ color: '#4B6180' }} />
                </div>
                <p className="text-white font-semibold mb-2">No emergency contacts yet</p>
                <p className="text-sm mb-5" style={{ color: '#6B8BAE' }}>Add contacts to notify them when you trigger SOS</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm mx-auto"
                  style={{ background: '#DC2626', color: 'white', border: 'none', cursor: 'pointer' }}>
                  <Plus className="w-4 h-4" /> Add First Contact
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {contacts.map(contact => {
                  const s = relStyle(contact.relationship)
                  const initials = contact.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
                  return (
                    <div key={contact.id}
                      style={{ background: '#111827', border: '1px solid #1A2236', borderRadius: 14, padding: 18, display: 'flex', alignItems: 'center', gap: 16, transition: 'border-color 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = '#2A3C56'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#1A2236'}>

                      {/* Avatar */}
                      <div style={{ width: 46, height: 46, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ color: s.text, fontWeight: 800, fontSize: 15 }}>{initials}</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-white font-semibold text-sm">{contact.name}</p>
                          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 100, background: s.bg, border: `1px solid ${s.border}`, color: s.text }}>
                            {contact.relationship}
                          </span>
                        </div>
                        <p className="text-sm mt-1 flex items-center gap-1.5" style={{ color: '#8AAAC8' }}>
                          <Phone className="w-3 h-3" style={{ color: '#4B6180' }} />
                          {contact.phone}
                        </p>
                        {contact.email && (
                          <p className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: '#6B8BAE' }}>
                            <Mail className="w-3 h-3" style={{ color: '#4B6180' }} />
                            {contact.email}
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 100, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#4ADE80' }}>Email alerts ON</span>
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => startEdit(contact)}
                          title="Edit"
                          style={{ width: 34, height: 34, background: '#1A2236', border: '1px solid #1F2C42', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8AAAC8' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#232F42'; e.currentTarget.style.color = 'white' }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#1A2236'; e.currentTarget.style.color = '#8AAAC8' }}>
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(contact.id)}
                          disabled={deletingId === contact.id}
                          title="Remove"
                          style={{ width: 34, height: 34, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#EF4444' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
                          {deletingId === contact.id
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Trash2 className="w-4 h-4" />
                          }
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Info box */}
            <div style={{ background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 12, padding: '14px 16px', display: 'flex', gap: 12 }}>
              <Users className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#60A5FA' }} />
              <p className="text-sm" style={{ color: '#8AAAC8', lineHeight: 1.6 }}>
                These contacts will be automatically notified with your GPS location when you press <strong style={{ color: 'white' }}>SOS</strong> as a victim. Make sure their phone numbers are correct.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}

export default function EmergencyContacts() {
  return <ToastProvider><ContactsContent /></ToastProvider>
}

