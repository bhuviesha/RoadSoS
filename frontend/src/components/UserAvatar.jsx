import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function UserAvatar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const initial = user?.name?.[0]?.toUpperCase() || 'U'
  const avatar = user?.avatar || localStorage.getItem('roadsos_avatar')

  return (
    <button
      onClick={() => navigate('/profile')}
      title="Profile"
      className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border-2 transition-opacity hover:opacity-80"
      style={{ borderColor: '#2A3C56' }}>
      {avatar
        ? <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
        : <div className="w-full h-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white text-xs font-bold">
            {initial}
          </div>
      }
    </button>
  )
}
