import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import {
  Shell, Topbar, Card, StatCard, Badge, DomainBadge, Avatar, ProgressBar, Spinner, O, ODIM,
  UsersIcon, CalIcon, FolderIcon, BarIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { DOMAINS } from '../utils/constants'
import { pct, formatDate, avatarColor } from '../utils/helpers'

const BORDER = '#2a2927'

export default function Analytics() {
  const { isAdmin } = useAuth()
  if (!isAdmin) return <Navigate to="/dashboard" replace />

  const { members, meetings, projects, attendance, loading } = useApp()

  const stats = useMemo(() => {
    const active    = members.filter(m => m.isActive).length
    const inactive  = members.length - active
    const completed = projects.filter(p => p.status === 'Completed').length
    const submitted = projects.filter(p => p.status !== 'Not Submitted').length
    const presentTotal = attendance.filter(a => a.status === 'Present').length
    const attendPct = pct(presentTotal, attendance.length)
    return { active, inactive, total: members.length, completed, submitted, totalProjects: projects.length, attendPct }
  }, [members, projects, attendance])

  // Domain-level stats
  const domainStats = useMemo(() => {
    return DOMAINS.map(domain => {
      const domainMembers  = members.filter(m => m.domain === domain)
      const domainProjects = projects.filter(p => p.domain === domain)
      const completed = domainProjects.filter(p => p.status === 'Completed').length
      const memberIds = domainMembers.map(m => m.id)
      const domainAttend = attendance.filter(a => memberIds.includes(a.memberId))
      const presentCount = domainAttend.filter(a => a.status === 'Present').length
      return {
        domain,
        memberCount:  domainMembers.length,
        projectCount: domainProjects.length,
        completionPct: pct(completed, domainProjects.length),
        attendPct:     pct(presentCount, domainAttend.length),
      }
    }).filter(d => d.memberCount > 0)
  }, [members, projects, attendance])

  // Top performers (highest attendance %)
  const topPerformers = useMemo(() => {
    return members.map(m => {
      const memberAttend = attendance.filter(a => a.memberId === m.id)
      const present = memberAttend.filter(a => a.status === 'Present').length
      const memberProjects = projects.filter(p => p.memberId === m.id)
      const completedProjects = memberProjects.filter(p => p.status === 'Completed').length
      return {
        ...m,
        attendPct:    pct(present, memberAttend.length),
        attendTotal:  memberAttend.length,
        completedPct: pct(completedProjects, memberProjects.length),
        projectCount: memberProjects.length,
      }
    })
    .filter(m => m.attendTotal > 0)
    .sort((a, b) => b.attendPct - a.attendPct)
    .slice(0, 6)
  }, [members, attendance, projects])

  // Project status breakdown
  const projectStatusData = useMemo(() => [
    { label: 'Completed',     count: projects.filter(p => p.status === 'Completed').length,     color: '#22c55e' },
    { label: 'In Review',     count: projects.filter(p => p.status === 'In Review').length,     color: '#f59e0b' },
    { label: 'Submitted',     count: projects.filter(p => p.status === 'Submitted').length,     color: '#3b82f6' },
    { label: 'Not Submitted', count: projects.filter(p => p.status === 'Not Submitted').length, color: '#ef4444' },
  ], [projects])

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title="Analytics" />
      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>
        <p className="text-sm mb-5" style={{ color: '#6a6460' }}>Real-time insights computed from live data.</p>

        {/* KPI row */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          <StatCard label="Total Members"    value={stats.total}        sub={`${stats.active} active`}        subColor="#22c55e" icon={UsersIcon}  />
          <StatCard label="Attendance Rate"  value={`${stats.attendPct}%`} sub={stats.attendPct >= 75 ? 'Healthy' : 'Below target'} subColor={stats.attendPct >= 75 ? '#22c55e' : '#ef4444'} icon={CalIcon} />
          <StatCard label="Projects Submitted" value={`${stats.submitted}/${stats.totalProjects}`} sub={`${stats.completed} completed`} subColor={O} icon={FolderIcon} />
          <StatCard label="Active Domains"   value={domainStats.length} sub="with members" subColor="#3b82f6" icon={BarIcon} />
        </div>

        <div className="grid grid-cols-3 gap-4 mb-5">
          {/* Project status breakdown */}
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-4" style={{ fontFamily: 'Syne' }}>Project Status Breakdown</h3>
            <div className="space-y-3">
              {projectStatusData.map(s => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: '#a09890' }}>{s.label}</span>
                    <span className="font-semibold" style={{ color: s.color }}>{s.count}</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: '#222120' }}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct(s.count, projects.length)}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Active vs inactive */}
          <Card className="p-4 flex flex-col">
            <h3 className="font-semibold text-sm mb-4" style={{ fontFamily: 'Syne' }}>Member Activity</h3>
            <div className="flex-1 flex items-center justify-center">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#222120" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#22c55e" strokeWidth="3"
                    strokeDasharray={`${pct(stats.active, stats.total)} ${100 - pct(stats.active, stats.total)}`}
                    strokeDashoffset="0" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold" style={{ fontFamily: 'Syne', color: '#22c55e' }}>{pct(stats.active, stats.total)}%</span>
                  <span className="text-xs" style={{ color: '#6a6460' }}>active</span>
                </div>
              </div>
            </div>
            <div className="flex justify-around mt-4 text-center">
              <div><div className="text-lg font-bold" style={{ color: '#22c55e' }}>{stats.active}</div><div className="text-xs" style={{ color: '#6a6460' }}>Active</div></div>
              <div><div className="text-lg font-bold" style={{ color: '#ef4444' }}>{stats.inactive}</div><div className="text-xs" style={{ color: '#6a6460' }}>Inactive</div></div>
            </div>
          </Card>

          {/* Top performers */}
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-4" style={{ fontFamily: 'Syne' }}>Top Performers</h3>
            <div className="space-y-3">
              {topPerformers.length === 0
                ? <p className="text-xs" style={{ color: '#6a6460' }}>No attendance data yet.</p>
                : topPerformers.map((m, i) => (
                  <div key={m.id} className="flex items-center gap-2.5">
                    <span className="text-xs font-bold w-4" style={{ color: i < 3 ? O : '#6a6460' }}>#{i + 1}</span>
                    <Avatar name={m.name} size="w-7 h-7" textSize="text-xs" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{m.name}</div>
                      <div className="text-xs truncate" style={{ color: '#6a6460' }}>{m.domain}</div>
                    </div>
                    <span className="text-xs font-bold" style={{ color: m.attendPct >= 80 ? '#22c55e' : m.attendPct >= 50 ? O : '#ef4444' }}>{m.attendPct}%</span>
                  </div>
                ))}
            </div>
          </Card>
        </div>

        {/* Domain performance table */}
        <Card>
          <div className="px-4 py-3 border-b font-semibold text-sm" style={{ borderColor: BORDER, fontFamily: 'Syne' }}>Domain Performance</div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  {['Domain', 'Members', 'Projects', 'Completion', 'Attendance'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs tracking-wider border-b" style={{ color: '#6a6460', borderColor: BORDER }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {domainStats.sort((a, b) => b.completionPct - a.completionPct).map(d => (
                  <tr key={d.domain} className="border-b last:border-0 hover:bg-neutral-900 transition-colors" style={{ borderColor: BORDER }}>
                    <td className="px-4 py-3"><DomainBadge domain={d.domain} /></td>
                    <td className="px-4 py-3 text-sm">{d.memberCount}</td>
                    <td className="px-4 py-3 text-sm">{d.projectCount}</td>
                    <td className="px-4 py-3 w-36"><ProgressBar pct={d.completionPct} /></td>
                    <td className="px-4 py-3 w-36">
                      {d.attendPct > 0
                        ? <ProgressBar pct={d.attendPct} />
                        : <span className="text-xs" style={{ color: '#6a6460' }}>No data</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Shell>
  )
}
