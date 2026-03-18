import { useState, useMemo, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../hooks/useToast'
import {
  Shell, Topbar, Card, Badge, Avatar, DomainBadge,
  Btn, Spinner, O, ODIM, CheckIcon, WarnIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { formatDate, formatTime, pct } from '../utils/helpers'

const BORDER = '#2a2927'

export default function Attendance() {
  const { members, meetings, attendance, bulkMarkAttendance, loading } = useApp()
  const { user, isAdmin, isLead } = useAuth()
  const { toast } = useToast()

  const [selectedMeetingId, setSelectedMeetingId] = useState('')
  const [localStatuses, setLocalStatuses]  = useState({}) // memberId → 'Present'|'Absent'|''
  const [saving, setSaving] = useState(false)

  // Filter meetings visible to this user
  const visibleMeetings = useMemo(() => {
    if (isAdmin) return meetings
    const myMember = members.find(m => m.id === user?.uid)
    return meetings.filter(m => m.domain === myMember?.domain || m.createdBy === user?.uid)
  }, [meetings, members, user, isAdmin])

  const selectedMeeting = useMemo(() =>
    visibleMeetings.find(m => m.id === selectedMeetingId) || null
  , [visibleMeetings, selectedMeetingId])

  // Members for the selected meeting's domain
  const domainMembers = useMemo(() => {
    if (!selectedMeeting) return []
    return members.filter(m => m.domain === selectedMeeting.domain && m.isActive)
  }, [members, selectedMeeting])

  // Load existing attendance records when meeting changes
  useEffect(() => {
    if (!selectedMeetingId) return
    const init = {}
    for (const m of domainMembers) {
      const rec = attendance.find(a => a.memberId === m.id && a.meetingId === selectedMeetingId)
      init[m.id] = rec?.status || ''
    }
    setLocalStatuses(init)
  }, [selectedMeetingId, domainMembers, attendance])

  const toggle = (memberId, status) => {
    setLocalStatuses(prev => ({
      ...prev,
      [memberId]: prev[memberId] === status ? '' : status,
    }))
  }

  const markedCount  = Object.values(localStatuses).filter(Boolean).length
  const presentCount = Object.values(localStatuses).filter(s => s === 'Present').length
  const totalCount   = domainMembers.length

  const handleSubmit = async () => {
    if (!selectedMeeting) return
    const records = domainMembers.map(m => ({ memberId: m.id, status: localStatuses[m.id] || 'Absent' }))
    setSaving(true)
    try {
      await bulkMarkAttendance(selectedMeetingId, selectedMeeting.date, records)
      toast('Attendance saved successfully!', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title="Attendance" />
      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>

        {/* Meeting selector */}
        <Card className="p-4 mb-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
            <div>
              <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: '#6a6460' }}>Select Meeting</label>
              <select
                value={selectedMeetingId}
                onChange={e => setSelectedMeetingId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm"
                style={{ background: '#222120', border: `1px solid ${BORDER}`, color: '#f0ede8' }}>
                <option value="">— Choose a meeting —</option>
                {visibleMeetings.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.title} · {formatDate(m.date)} {formatTime(m.time)}
                  </option>
                ))}
              </select>
            </div>
            {selectedMeeting && (
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1.5" style={{ color: '#6a6460' }}>Domain</label>
                <div className="px-3 py-2.5 rounded-lg text-sm" style={{ background: '#222120', border: `1px solid ${BORDER}` }}>
                  <DomainBadge domain={selectedMeeting.domain} />
                </div>
              </div>
            )}
            {selectedMeeting && (
              <div className="rounded-xl px-5 py-2.5 flex flex-col justify-center" style={{ background: ODIM, border: `1px solid ${O}` }}>
                <div className="text-xs font-semibold tracking-widest uppercase" style={{ color: O }}>Live Stats</div>
                <div className="text-xl font-bold" style={{ color: O, fontFamily: 'Syne' }}>
                  {markedCount} / {totalCount} Marked
                </div>
                <div className="text-xs" style={{ color: '#a09890' }}>{presentCount} present · {markedCount - presentCount} absent</div>
              </div>
            )}
          </div>
        </Card>

        {!selectedMeeting ? (
          <Card className="p-12 text-center">
            <div className="text-4xl mb-3 opacity-30">📋</div>
            <p className="text-sm" style={{ color: '#6a6460' }}>Select a meeting above to mark attendance.</p>
          </Card>
        ) : (
          <>
            {/* Attendance table */}
            <Card className="mb-4 overflow-hidden">
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: BORDER }}>
                <span className="font-semibold text-sm">{selectedMeeting.title}</span>
                <span className="text-xs" style={{ color: '#6a6460' }}>{formatDate(selectedMeeting.date)} · {formatTime(selectedMeeting.time)}</span>
              </div>
              <table className="w-full">
                <thead>
                  <tr>
                    {['Member', 'Email', 'Role', 'Status', 'Mark Attendance'].map((h, i) => (
                      <th key={h} className={`text-left px-4 py-2.5 text-xs tracking-wider border-b ${i === 4 ? 'text-right' : ''}`}
                        style={{ color: '#6a6460', borderColor: BORDER }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {domainMembers.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-sm" style={{ color: '#6a6460' }}>No active members in this domain.</td></tr>
                  ) : domainMembers.map(m => {
                    const status = localStatuses[m.id] || ''
                    return (
                      <tr key={m.id} className="border-b last:border-0 transition-colors"
                        style={{ borderColor: BORDER, background: status === 'Present' ? 'rgba(34,197,94,.03)' : status === 'Absent' ? 'rgba(239,68,68,.03)' : '' }}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={m.name} size="w-8 h-8" />
                            <span className="text-sm font-medium">{m.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs" style={{ color: '#a09890' }}>{m.email}</td>
                        <td className="px-4 py-3"><Badge label={m.role} /></td>
                        <td className="px-4 py-3">
                          {status
                            ? <Badge label={status} />
                            : <span className="text-xs" style={{ color: '#6a6460' }}>Not marked</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => toggle(m.id, 'Present')}
                              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all"
                              style={{
                                background: status === 'Present' ? '#22c55e' : 'transparent',
                                color: status === 'Present' ? '#fff' : '#22c55e',
                                border: `1px solid ${status === 'Present' ? '#22c55e' : '#333'}`,
                                cursor: 'pointer',
                              }}>
                              Present
                            </button>
                            <button
                              onClick={() => toggle(m.id, 'Absent')}
                              className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all"
                              style={{
                                background: status === 'Absent' ? '#ef4444' : 'transparent',
                                color: status === 'Absent' ? '#fff' : '#ef4444',
                                border: `1px solid ${status === 'Absent' ? '#ef4444' : '#333'}`,
                                cursor: 'pointer',
                              }}>
                              Absent
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Card>

            {/* Submit bar */}
            <Card className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: ODIM, border: `1px solid ${O}`, color: O }}>
                <CheckIcon />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm mb-0.5">Submit Attendance Report</div>
                <div className="text-xs" style={{ color: '#a09890' }}>
                  {markedCount < totalCount
                    ? `${totalCount - markedCount} member(s) not yet marked — they will be saved as Absent.`
                    : 'All members marked. Ready to submit.'}
                </div>
              </div>
              <Btn onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving…' : 'Save Attendance'}
              </Btn>
            </Card>
          </>
        )}
      </div>
    </Shell>
  )
}
