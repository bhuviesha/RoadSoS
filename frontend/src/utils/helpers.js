export function formatDate(isoString) {
  if (!isoString) return 'N/A'
  return new Date(isoString).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function timeAgo(isoString) {
  const seconds = Math.floor((Date.now() - new Date(isoString)) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function severityColor(severity) {
  const map = {
    Critical: 'text-red-400',
    High: 'text-orange-400',
    Medium: 'text-yellow-400',
    Low: 'text-green-400',
  }
  return map[severity] || 'text-navy-400'
}

export function severityBg(severity) {
  const map = {
    Critical: 'bg-red-500/20 border-red-500/30',
    High: 'bg-orange-500/20 border-orange-500/30',
    Medium: 'bg-yellow-500/20 border-yellow-500/30',
    Low: 'bg-green-500/20 border-green-500/30',
  }
  return map[severity] || 'bg-navy-500/20 border-navy-500/30'
}

export function statusColor(status) {
  const map = {
    Pending: 'text-yellow-400',
    'In Progress': 'text-blue-400',
    Resolved: 'text-green-400',
  }
  return map[status] || 'text-navy-400'
}

export function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export function relationshipIcon(rel) {
  const map = {
    Guardian: '👤',
    Family: '👨‍👩‍👧',
    Friend: '👫',
    Doctor: '⚕️',
    Service: '🚑',
  }
  return map[rel] || '📞'
}
