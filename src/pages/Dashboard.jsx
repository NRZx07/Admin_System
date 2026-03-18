import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import {
  Shell, Topbar, Card, StatCard, Badge, DomainBadge, Avatar,
  Spinner, Btn, O, ODIM,
  UsersIcon, CalIcon, FolderIcon, BarIcon, CheckIcon, ClockIcon, WarnIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { formatDate, formatTime, pct } from '../utils/helpers'

const BORDER = '#2a2927'

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const { members, meetings, projects, attendance, loading } = useApp()
  const nav = useNavigate()

  const stats = useMemo(() => {
    const active   = members.filter(m => m.isActive).length
    const submitted = projects.filter(p => p.status !== 'Not Submitted').length
    const completed = projects.filter(p => p.status === 'Completed').length
    const totalPresent = attendance.filter(a => a.status === 'Present').length
    return { active, total: members.length, submitted, completed, totalProjects: projects.length, attendPct: pct(totalPresent, attendance.length) }
  }, [members, projects, attendance])

  // Sort meetings by date, show upcoming first
  const upcomingMeetings = useMemo(() =>
    [...meetings]
      .sort((a, b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time))
      .slice(0, 6)
  , [meetings])

  // Recent projects
  const recentProjects = useMemo(() =>
    [...projects]
      .filter(p => p.submissionDate)
      .sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
      .slice(0, 5)
  , [projects])

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title={`Welcome back, ${user?.name?.split(' ')[0]} 👋`} />

      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          <StatCard label="Total Members"    value={stats.total}       sub={`${stats.active} active`}  subColor="#22c55e" icon={UsersIcon}  />
          <StatCard label="Meetings"         value={meetings.length}   sub="scheduled"                  subColor="#3b82f6" icon={CalIcon}    />
          <StatCard label="Projects"         value={stats.totalProjects} sub={`${stats.completed} done`} subColor={O}      icon={FolderIcon} />
          <StatCard label="Avg Attendance"   value={`${stats.attendPct}%`} sub={stats.attendPct >= 80 ? 'Good' : 'Needs work'} subColor={stats.attendPct >= 80 ? '#22c55e' : '#ef4444'} icon={BarIcon} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Upcoming Meetings */}
          <div className="col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-sm" style={{ fontFamily: 'Syne' }}>Upcoming Meetings</h2>
              <Btn variant="ghost" className="text-xs" style={{ color: O }} onClick={() => nav('/meetings')}>View all →</Btn>
            </div>
            <div className="space-y-2">
              {upcomingMeetings.length === 0
                ? <Card className="p-6 text-center text-sm" style={{ color: '#6a6460' }}>No meetings scheduled yet.</Card>
                : upcomingMeetings.map(m => {
                  const creator = members.find(mb => mb.id === m.createdBy)
                  return (
                    <Card key={m.id} className="p-4 flex items-start gap-3 hover:border-orange-600 transition-colors cursor-pointer" onClick={() => nav('/meetings')}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold" style={{ background: ODIM, color: O }}>
                        {new Date(m.date).getDate()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-sm truncate">{m.title}</div>
                          <DomainBadge domain={m.domain} />
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs flex items-center gap-1" style={{ color: '#6a6460' }}>
                            <CalIcon /> {formatDate(m.date)}
                          </span>
                          <span className="text-xs flex items-center gap-1" style={{ color: '#6a6460' }}>
                            <ClockIcon /> {formatTime(m.time)}
                          </span>
                          {creator && <span className="text-xs" style={{ color: '#6a6460' }}>by {creator.name}</span>}
                        </div>
                      </div>
                    </Card>
                  )
                })}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Project status donut */}
            <div>
              <h2 className="font-bold text-sm mb-3" style={{ fontFamily: 'Syne' }}>Project Status</h2>
              <Card className="p-4">
                {['Completed', 'Submitted', 'In Review', 'Not Submitted'].map(status => {
                  const count = projects.filter(p => p.status === status).length
                  const p = pct(count, projects.length)
                  return (
                    <div key={status} className="mb-3 last:mb-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: '#a09890' }}>{status}</span>
                        <span style={{ color: '#f0ede8' }}>{count}</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: '#222120' }}>
                        <div className="h-full rounded-full transition-all"
                          style={{ width: `${p}%`, background: status === 'Completed' ? '#22c55e' : status === 'Submitted' ? '#3b82f6' : status === 'In Review' ? '#f59e0b' : '#ef4444' }} />
                      </div>
                    </div>
                  )
                })}
              </Card>
            </div>

            {/* Recent activity */}
            <div>
              <h2 className="font-bold text-sm mb-3" style={{ fontFamily: 'Syne' }}>Recent Submissions</h2>
              <Card className="divide-y" style={{ '--tw-divide-opacity': 1 }}>
                {recentProjects.length === 0
                  ? <div className="p-4 text-xs text-center" style={{ color: '#6a6460' }}>No submissions yet.</div>
                  : recentProjects.map(p => {
                    const member = members.find(m => m.id === p.memberId)
                    return (
                      <div key={p.id} className="flex items-center gap-3 p-3">
                        <Avatar name={member?.name || '?'} size="w-7 h-7" textSize="text-xs" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{p.projectTitle}</div>
                          <div className="text-xs truncate" style={{ color: '#6a6460' }}>{member?.name}</div>
                        </div>
                        <Badge label={p.status} />
                      </div>
                    )
                  })}
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  )
}
