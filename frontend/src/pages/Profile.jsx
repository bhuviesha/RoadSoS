import React, { useState, useRef } from 'react'
import { User, Phone, Mail, Shield, Save, Loader2, Camera, Lock, Eye, EyeOff, CheckCircle, AlertCircle, LogOut, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Profile() {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState(null)

  const [avatar, setAvatar] = useState(user?.avatar || localStorage.getItem('roadsos_avatar') || null)
  const [avatarLoading, setAvatarLoading] = useState(false)

  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState(null)

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setSaveMsg({ type: 'error', text: 'Photo must be under 2MB.' }); return }
    setAvatarLoading(true)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const b64 = ev.target.result
      setAvatar(b64)
      localStorage.setItem('roadsos_avatar', b64)
      updateUser({ avatar: b64 })
      setAvatarLoading(false)
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveMsg(null)
    try {
      const { data } = await api.put('/api/auth/profile', { name: form.name, phone: form.phone })
      updateUser(data)
      setSaveMsg({ type: 'success', text: 'Profile saved successfully!' })
    } catch (err) {
      setSaveMsg({ type: 'error', text: err.response?.data?.detail || 'Failed to save profile.' })
    } finally {
      setSaving(false)
      setTimeout(() => setSaveMsg(null), 4000)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPw !== pwForm.confirm) { setPwMsg({ type: 'error', text: 'New passwords do not match.' }); return }
    if (pwForm.newPw.length < 6) { setPwMsg({ type: 'error', text: 'Password must be at least 6 characters.' }); return }
    setPwSaving(true)
    setPwMsg(null)
    try {
      await api.put('/api/auth/change-password', { current_password: pwForm.current, new_password: pwForm.newPw })
      setPwMsg({ type: 'success', text: 'Password changed! Please sign in again.' })
      setPwForm({ current: '', newPw: '', confirm: '' })
      setTimeout(() => { logout(); navigate('/login') }, 2000)
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.detail || 'Failed to change password.' })
    } finally {
      setPwSaving(false)
    }
  }

  const inputCls = 'input-field pl-10'

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0B0F1E' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <div className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b flex-shrink-0" style={{ borderColor: '#1A2236', background: '#0B0F1E' }}>
          <div>
            <h1 className="text-white font-bold text-base md:text-lg">Profile & Settings</h1>
            <p className="text-xs mt-0.5 hidden sm:block" style={{ color: '#6B8BAE' }}>Manage your account and security</p>
          </div>
          <button onClick={() => { logout(); navigate('/login') }}
            className="flex items-center gap-1.5 text-xs md:text-sm font-medium px-3 md:px-4 py-2 rounded-lg transition-colors"
            style={{ color: '#EF4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>

        <div className="flex-1 p-4 md:p-6 pb-20 lg:pb-6">
          <div className="max-w-2xl mx-auto space-y-5">

            {/* Avatar */}
            <div className="card p-6">
              <h2 className="text-white font-semibold text-sm mb-5 flex items-center gap-2">
                <Camera className="w-4 h-4 text-red-400" /> Profile Photo
              </h2>
              <div className="flex items-center gap-6">
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 flex items-center justify-center"
                    style={{ borderColor: '#1F2C42', background: '#1A2236' }}>
                    {avatarLoading
                      ? <Loader2 className="w-6 h-6 animate-spin text-red-400" />
                      : avatar
                        ? <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                        : <span className="text-3xl font-bold text-white">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
                    }
                  </div>
                  <button onClick={() => fileRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center shadow-lg transition-colors border-2"
                    style={{ borderColor: '#0B0F1E' }}>
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </div>
                <div>
                  <p className="text-white font-semibold text-lg">{user?.name || 'User'}</p>
                  <p className="text-sm mb-3" style={{ color: '#6B8BAE' }}>{user?.email}</p>
                  <button onClick={() => fileRef.current?.click()}
                    className="text-sm font-medium px-4 py-2 rounded-lg transition-colors border"
                    style={{ color: '#8AAAC8', borderColor: '#1F2C42', background: '#1A2236' }}>
                    Upload New Photo
                  </button>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <form onSubmit={handleSaveProfile} className="card p-6 space-y-4">
              <h2 className="text-white font-semibold text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-blue-400" /> Personal Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className={inputCls} placeholder="Your full name" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className={inputCls} placeholder="+91-XXXXX-XXXXX" type="tel" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>Email Address (read-only)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                  <input value={user?.email || ''} readOnly className={`${inputCls} opacity-40 cursor-not-allowed`} />
                </div>
              </div>
              {saveMsg && (
                <div className={`flex items-center gap-2 text-sm rounded-lg p-3 ${saveMsg.type === 'success' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                  {saveMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {saveMsg.text}
                </div>
              )}
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>

            {/* Emergency Contacts link */}
            <Link to="/contacts"
              className="card p-5 flex items-center gap-4 no-underline hover:border-green-500/40 transition-colors"
              style={{ display: 'flex', textDecoration: 'none', borderColor: 'rgba(34,197,94,0.2)' }}>
              <div style={{ width: 40, height: 40, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Phone className="w-5 h-5" style={{ color: '#4ADE80' }} />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">Emergency Contacts</p>
                <p className="text-xs mt-0.5" style={{ color: '#6B8BAE' }}>Manage who gets notified when you trigger SOS</p>
              </div>
              <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: '#4B6180' }} />
            </Link>

            {/* Change Password */}
            <form onSubmit={handleChangePassword} className="card p-6 space-y-4">
              <h2 className="text-white font-semibold text-sm flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" /> Change Password
              </h2>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>Current Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                  <input type={showCurrent ? 'text' : 'password'} value={pwForm.current}
                    onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                    className={`${inputCls} pr-11`} placeholder="Enter current password" required />
                  <button type="button" onClick={() => setShowCurrent(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6B8BAE' }}>
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                    <input type={showNew ? 'text' : 'password'} value={pwForm.newPw}
                      onChange={e => setPwForm(f => ({ ...f, newPw: e.target.value }))}
                      className={`${inputCls} pr-11`} placeholder="Min. 6 characters" required />
                    <button type="button" onClick={() => setShowNew(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6B8BAE' }}>
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B8BAE' }}>Confirm New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B8BAE' }} />
                    <input type="password" value={pwForm.confirm}
                      onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                      className={inputCls}
                      style={{ borderColor: pwForm.confirm && pwForm.confirm !== pwForm.newPw ? '#EF4444' : '' }}
                      placeholder="Repeat new password" required />
                  </div>
                  {pwForm.confirm && pwForm.confirm !== pwForm.newPw && (
                    <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                  )}
                </div>
              </div>
              {pwMsg && (
                <div className={`flex items-center gap-2 text-sm rounded-lg p-3 ${pwMsg.type === 'success' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                  {pwMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {pwMsg.text}
                </div>
              )}
              <button type="submit" disabled={pwSaving}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                style={{ background: 'rgba(168,85,247,0.15)', color: '#C084FC', border: '1px solid rgba(168,85,247,0.3)' }}>
                {pwSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                {pwSaving ? 'Changing...' : 'Change Password'}
              </button>
            </form>

            {/* Account info */}
            <div className="card p-6">
              <h2 className="text-white font-semibold text-sm flex items-center gap-2 mb-4">
                <Shield className="w-4 h-4 text-green-400" /> Account Status
              </h2>
              <div className="space-y-3">
                {[
                  { label: 'Account Type', value: 'Free Account',    badge: true,  badgeColor: 'text-green-400 bg-green-500/20 border-green-500/30' },
                  { label: 'Session',      value: 'JWT Active',      badge: true,  badgeColor: 'text-blue-400 bg-blue-500/20 border-blue-500/30' },
                  { label: 'Data Storage', value: 'SQLite (local)',  badge: false },
                  { label: 'AI Engine',    value: 'Azure Grok 4.3', badge: false },
                ].map(({ label, value, badge, badgeColor }) => (
                  <div key={label} className="flex items-center justify-between py-2.5 border-b last:border-0" style={{ borderColor: '#1A2236' }}>
                    <span className="text-sm" style={{ color: '#8AAAC8' }}>{label}</span>
                    {badge
                      ? <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${badgeColor}`}>{value}</span>
                      : <span className="text-sm font-medium" style={{ color: '#6B8BAE' }}>{value}</span>
                    }
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
