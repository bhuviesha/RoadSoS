import React from 'react'

export default function EmergencyCard({ label, value, icon: Icon, color, bg, trend }) {
  return (
    <div className="card p-5 flex items-center gap-4 hover:border-navy-300 transition-colors">
      <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="min-w-0">
        <p className="text-navy-500 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-navy-900 text-2xl font-bold mt-0.5">{value}</p>
        {trend && (
          <p className="text-xs text-navy-500 mt-0.5">{trend}</p>
        )}
      </div>
    </div>
  )
}
