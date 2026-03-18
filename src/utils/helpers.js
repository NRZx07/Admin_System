export const genId = (prefix = 'id') =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

export const formatDate = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatTime = (t) => {
  if (!t) return '—'
  const [h, m] = t.split(':')
  const hr = parseInt(h)
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
}

export const pct = (num, den) => (den === 0 ? 0 : Math.round((num / den) * 100))

export const avatarColor = (name = '') => {
  const colors = ['#F07B16','#3b82f6','#a855f7','#22c55e','#14b8a6','#ef4444','#f59e0b','#06b6d4']
  let hash = 0
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

export const initials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

// Returns conflicting meeting(s) — replace body with real Firestore query later
export const detectConflict = (meetings, date, time, domain, excludeId = null) => {
  const [nh, nm] = time.split(':').map(Number)
  const newMins = nh * 60 + nm
  return meetings.filter(
    m =>
      m.id !== excludeId &&
      m.domain === domain &&
      m.date === date &&
      Math.abs(parseInt(m.time) * 60 + parseInt(m.time.split(':')[1]) - newMins) < 60
  )
}
