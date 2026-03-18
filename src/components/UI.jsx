import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { avatarColor, initials } from '../utils/helpers'

export const O    = '#F07B16'
export const ODIM = 'rgba(240,123,22,0.15)'
const BG2         = '#1a1918'
const BG3         = '#222120'
const BORDER      = '#2a2927'

// ── Avatar ──────────────────────────────────────────────────────────
export const Avatar = ({ name = '', size = 'w-8 h-8', textSize = 'text-xs', bg }) => (
  <div className={`${size} rounded-full flex items-center justify-center font-bold ${textSize} flex-shrink-0`}
    style={{ background: bg || avatarColor(name) }}>
    {initials(name)}
  </div>
)

// ── Badge ────────────────────────────────────────────────────────────
export const Badge = ({ label, type }) => {
  const styles = {
    success:  { bg: 'rgba(34,197,94,.15)',   color: '#4ade80' },
    error:    { bg: 'rgba(239,68,68,.15)',   color: '#f87171' },
    warning:  { bg: 'rgba(234,179,8,.15)',   color: '#fbbf24' },
    info:     { bg: 'rgba(59,130,246,.15)',  color: '#60a5fa' },
    orange:   { bg: ODIM,                   color: O         },
    neutral:  { bg: 'rgba(100,100,100,.15)',color: '#aaa'    },
  }
  const statusMap = {
    'Completed':     'success',
    'Submitted':     'info',
    'In Review':     'warning',
    'Not Submitted': 'error',
    'Present':       'success',
    'Absent':        'error',
    'Active':        'success',
    'Inactive':      'neutral',
    'Admin':         'orange',
    'Lead':          'info',
    'Member':        'neutral',
  }
  const s = styles[type || statusMap[label] || 'neutral']
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
      style={{ background: s.bg, color: s.color }}>
      {s.color !== '#aaa' && <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />}
      {label}
    </span>
  )
}

// ── Domain Badge ─────────────────────────────────────────────────────
export const DomainBadge = ({ domain }) => {
  const colorMap = {
    'Web Development': '#3b82f6','AI / ML': '#a855f7','Java': '#f59e0b',
    'UI / UX': '#ec4899','IoT & Embedded Systems': '#06b6d4','Android Development': '#22c55e',
    'Graphic Designing': '#f97316','Photography & Video Editing': '#8b5cf6',
    'Game Development & AR/VR': '#14b8a6','Content Writing': '#64748b',
    'Marketing & PR': '#ef4444','Cloud Computing': '#0ea5e9',
    'Cyber Security': '#dc2626','Data Analytics': '#7c3aed',
  }
  const color = colorMap[domain] || '#888'
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{ background: color + '22', color }}>
      {domain}
    </span>
  )
}

// ── Progress Bar ─────────────────────────────────────────────────────
export const ProgressBar = ({ pct, color = O, showLabel = true }) => (
  <div className="flex items-center gap-2">
    <div className="flex-1 h-1.5 rounded-full" style={{ background: '#222120' }}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: pct >= 80 ? '#22c55e' : pct >= 50 ? O : '#ef4444' }} />
    </div>
    {showLabel && <span className="text-xs w-8 text-right" style={{ color: pct >= 80 ? '#22c55e' : pct >= 50 ? O : '#ef4444' }}>{pct}%</span>}
  </div>
)

// ── Sidebar NavLink ──────────────────────────────────────────────────
export const SidebarLink = ({ to, icon: Icon, label }) => (
  <NavLink to={to}
    className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all w-full ${isActive ? '' : 'hover:bg-neutral-800'}`}
    style={({ isActive }) => ({ background: isActive ? O : 'transparent', color: isActive ? '#fff' : '#a09890' })}>
    <Icon /><span>{label}</span>
  </NavLink>
)

// ── Topbar ───────────────────────────────────────────────────────────
export const Topbar = ({ title, search, onSearch, searchPlaceholder = 'Search...' }) => {
  const { user, logout } = useAuth()
  return (
    <div className="h-14 flex items-center px-5 gap-3 border-b flex-shrink-0" style={{ background: BG2, borderColor: BORDER }}>
      {title && <h1 className="font-bold text-base mr-2" style={{ fontFamily: 'Syne' }}>{title}</h1>}
      {onSearch !== undefined && (
        <div className="flex-1 max-w-sm relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6a6460' }}>
            <SearchIcon />
          </span>
          <input value={search} onChange={e => onSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-full text-sm"
            style={{ background: BG3, border: `1px solid ${BORDER}`, color: '#f0ede8' }}
            placeholder={searchPlaceholder} />
        </div>
      )}
      <div className="ml-auto flex items-center gap-3">
        <span className="text-xs px-2 py-1 rounded-lg" style={{ background: ODIM, color: O }}>{user?.role}</span>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-sm font-medium leading-tight">{user?.name}</div>
            <div className="text-xs" style={{ color: '#6a6460' }}>{user?.email}</div>
          </div>
          <Avatar name={user?.name || ''} />
        </div>
        <button onClick={logout} title="Logout"
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:border-orange-500"
          style={{ background: BG3, border: `1px solid ${BORDER}`, color: '#a09890' }}>
          <LogoutIcon />
        </button>
      </div>
    </div>
  )
}

// ── Card ─────────────────────────────────────────────────────────────
export const Card = ({ children, className = '', style = {} }) => (
  <div className={`rounded-xl ${className}`} style={{ background: BG2, border: `1px solid ${BORDER}`, ...style }}>
    {children}
  </div>
)

// ── Modal ────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, width = 'max-w-lg' }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.7)' }} onClick={onClose}>
      <div className={`w-full ${width} rounded-2xl p-6`} style={{ background: '#1a1918', border: `1px solid ${BORDER}` }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-base" style={{ fontFamily: 'Syne' }}>{title}</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
            style={{ background: '#222120', border: `1px solid ${BORDER}`, color: '#a09890', cursor: 'pointer' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Form Field ───────────────────────────────────────────────────────
export const Field = ({ label, error, children }) => (
  <div className="mb-4">
    {label && <label className="block text-xs font-medium mb-1.5 uppercase tracking-wider" style={{ color: '#6a6460' }}>{label}</label>}
    {children}
    {error && <p className="text-xs mt-1" style={{ color: '#f87171' }}>{error}</p>}
  </div>
)

export const inputCls = `w-full px-3 py-2.5 rounded-lg text-sm transition-all`
export const inputStyle = { background: '#222120', border: `1px solid ${BORDER}`, color: '#f0ede8' }
export const focusStyle = { borderColor: O }

export const Input = ({ error, ...props }) => (
  <input {...props}
    className={`${inputCls} ${props.className || ''}`}
    style={{ ...inputStyle, ...(error ? { borderColor: '#ef4444' } : {}), ...props.style }}
    onFocus={e => e.target.style.borderColor = O}
    onBlur={e => e.target.style.borderColor = error ? '#ef4444' : BORDER} />
)

export const Select = ({ error, children, ...props }) => (
  <select {...props}
    className={`${inputCls} cursor-pointer ${props.className || ''}`}
    style={{ ...inputStyle, ...(error ? { borderColor: '#ef4444' } : {}), ...props.style }}>
    {children}
  </select>
)

export const Textarea = ({ error, ...props }) => (
  <textarea {...props}
    className={`${inputCls} resize-none ${props.className || ''}`}
    style={{ ...inputStyle, ...(error ? { borderColor: '#ef4444' } : {}), ...props.style }}
    onFocus={e => e.target.style.borderColor = O}
    onBlur={e => e.target.style.borderColor = error ? '#ef4444' : BORDER} />
)

// ── Buttons ──────────────────────────────────────────────────────────
export const Btn = ({ variant = 'primary', children, className = '', ...props }) => {
  const base = `px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed`
  const variants = {
    primary: { background: O, color: '#fff', border: 'none' },
    outline: { background: 'transparent', color: '#f0ede8', border: `1px solid ${BORDER}` },
    danger:  { background: 'rgba(239,68,68,.15)', color: '#f87171', border: '1px solid rgba(239,68,68,.3)' },
    ghost:   { background: 'transparent', color: '#a09890', border: 'none' },
  }
  return <button {...props} className={`${base} ${className}`} style={{ ...variants[variant], cursor: 'pointer', ...props.style }}>{children}</button>
}

// ── Confirm Dialog ───────────────────────────────────────────────────
export const Confirm = ({ open, message, onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title="Confirm Action" width="max-w-sm">
    <p className="text-sm mb-5" style={{ color: '#a09890' }}>{message}</p>
    <div className="flex gap-2 justify-end">
      <Btn variant="outline" onClick={onCancel}>Cancel</Btn>
      <Btn variant="danger" onClick={onConfirm}>Confirm</Btn>
    </div>
  </Modal>
)

// ── Table ────────────────────────────────────────────────────────────
export const Table = ({ cols, data, renderRow, emptyMsg = 'No records found.' }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr>
          {cols.map(c => (
            <th key={c} className="text-left px-4 py-2.5 text-xs tracking-wider border-b"
              style={{ color: '#6a6460', borderColor: BORDER }}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.length === 0
          ? <tr><td colSpan={cols.length} className="text-center py-10 text-sm" style={{ color: '#6a6460' }}>{emptyMsg}</td></tr>
          : data.map((row, i) => renderRow(row, i))}
      </tbody>
    </table>
  </div>
)

// ── Stat Card ────────────────────────────────────────────────────────
export const StatCard = ({ label, value, sub, subColor, icon: Icon }) => (
  <Card className="p-4">
    <div className="flex items-start justify-between mb-2">
      {Icon && <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: ODIM, color: O }}><Icon /></div>}
      {sub && <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: subColor ? subColor + '22' : ODIM, color: subColor || O }}>{sub}</span>}
    </div>
    <div className="text-xs mb-1" style={{ color: '#a09890' }}>{label}</div>
    <div className="text-2xl font-bold" style={{ fontFamily: 'Syne' }}>{value}</div>
  </Card>
)

// ── Spinner ──────────────────────────────────────────────────────────
export const Spinner = () => (
  <div className="flex items-center justify-center h-40">
    <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: O, borderTopColor: 'transparent' }} />
  </div>
)

// ── Empty State ──────────────────────────────────────────────────────
export const Empty = ({ message = 'No data yet.' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="text-3xl opacity-30">📭</div>
    <p className="text-sm" style={{ color: '#6a6460' }}>{message}</p>
  </div>
)

// ── Pagination ───────────────────────────────────────────────────────
export const Pagination = ({ page, total, perPage = 10, onChange }) => {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 border-t" style={{ borderColor: BORDER }}>
      <span className="text-xs mr-auto" style={{ color: '#a09890' }}>
        Showing {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
      </span>
      {[...Array(Math.min(totalPages, 5))].map((_, i) => {
        const p = i + 1
        return <button key={p} onClick={() => onChange(p)}
          className="w-7 h-7 rounded text-xs transition-all"
          style={{ background: page === p ? O : 'transparent', color: page === p ? '#fff' : '#a09890', border: page === p ? 'none' : `1px solid ${BORDER}`, cursor: 'pointer' }}>{p}</button>
      })}
    </div>
  )
}

// ── Shell layout ─────────────────────────────────────────────────────
export const Shell = ({ sidebar, children }) => (
  <div className="flex min-h-screen" style={{ background: '#111110' }}>
    <aside className="w-52 flex-shrink-0 flex flex-col border-r" style={{ background: BG2, borderColor: BORDER, minHeight: '100vh' }}>
      {sidebar}
    </aside>
    <div className="flex-1 flex flex-col min-w-0">{children}</div>
  </div>
)

// ── Icons ────────────────────────────────────────────────────────────
export const SearchIcon  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
export const LogoutIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
export const PlusIcon    = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
export const EditIcon    = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
export const TrashIcon   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
export const GridIcon    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
export const UsersIcon   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
export const CalIcon     = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
export const FolderIcon  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
export const BarIcon     = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
export const CheckIcon   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
export const WarnIcon    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
export const ClockIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
export const ShieldIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={O} strokeWidth="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
export const EyeIcon     = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
export const EyeOffIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
