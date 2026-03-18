import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import * as memberSvc    from '../services/memberService'
import * as meetingSvc   from '../services/meetingService'
import * as attendSvc    from '../services/attendanceService'
import * as projectSvc   from '../services/projectService'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [members,    setMembers]    = useState([])
  const [meetings,   setMeetings]   = useState([])
  const [attendance, setAttendance] = useState([])
  const [projects,   setProjects]   = useState([])
  const [loading,    setLoading]    = useState(true)

  // ── Bootstrap: load all data on mount ─────────────────────────────
  useEffect(() => {
    Promise.all([
      memberSvc.getMembers(),
      meetingSvc.getMeetings(),
      attendSvc.getAttendance(),
      projectSvc.getProjects(),
    ]).then(([m, mt, a, p]) => {
      setMembers(m); setMeetings(mt); setAttendance(a); setProjects(p)
    }).finally(() => setLoading(false))
  }, [])

  // ── MEMBERS ────────────────────────────────────────────────────────
  const addMember = useCallback(async (data) => {
    const m = await memberSvc.addMember(data)
    setMembers(prev => [...prev, m])
    return m
  }, [])

  const updateMember = useCallback(async (id, data) => {
    const m = await memberSvc.updateMember(id, data)
    setMembers(prev => prev.map(x => x.id === id ? m : x))
    return m
  }, [])

  const deleteMember = useCallback(async (id) => {
    await memberSvc.deleteMember(id)
    setMembers(prev => prev.filter(x => x.id !== id))
  }, [])

  // ── MEETINGS ───────────────────────────────────────────────────────
  const addMeeting = useCallback(async (data) => {
    const m = await meetingSvc.addMeeting(data)
    setMeetings(prev => [...prev, m])
    return m
  }, [])

  const updateMeeting = useCallback(async (id, data) => {
    const m = await meetingSvc.updateMeeting(id, data)
    setMeetings(prev => prev.map(x => x.id === id ? m : x))
    return m
  }, [])

  const deleteMeeting = useCallback(async (id) => {
    await meetingSvc.deleteMeeting(id)
    setMeetings(prev => prev.filter(x => x.id !== id))
  }, [])

  const checkConflict = useCallback(async (date, time, domain, excludeId) => {
    return meetingSvc.checkConflict(date, time, domain, excludeId)
  }, [])

  // ── ATTENDANCE ─────────────────────────────────────────────────────
  const markAttendance = useCallback(async (memberId, meetingId, date, status) => {
    const rec = await attendSvc.markAttendance(memberId, meetingId, date, status)
    setAttendance(prev => {
      const exists = prev.find(a => a.memberId === memberId && a.meetingId === meetingId)
      return exists
        ? prev.map(a => (a.memberId === memberId && a.meetingId === meetingId) ? rec : a)
        : [...prev, rec]
    })
    return rec
  }, [])

  const bulkMarkAttendance = useCallback(async (meetingId, date, records) => {
    const results = await attendSvc.bulkMarkAttendance(meetingId, date, records)
    setAttendance(prev => {
      let updated = [...prev]
      for (const rec of results) {
        const idx = updated.findIndex(a => a.memberId === rec.memberId && a.meetingId === rec.meetingId)
        if (idx >= 0) updated[idx] = rec
        else updated.push(rec)
      }
      return updated
    })
    return results
  }, [])

  // ── PROJECTS ───────────────────────────────────────────────────────
  const addProject = useCallback(async (data) => {
    const p = await projectSvc.addProject(data)
    setProjects(prev => [...prev, p])
    return p
  }, [])

  const updateProjectStatus = useCallback(async (id, status) => {
    const p = await projectSvc.updateProjectStatus(id, status)
    setProjects(prev => prev.map(x => x.id === id ? p : x))
    return p
  }, [])

  const updateProject = useCallback(async (id, data) => {
    const p = await projectSvc.updateProject(id, data)
    setProjects(prev => prev.map(x => x.id === id ? p : x))
    return p
  }, [])

  const deleteProject = useCallback(async (id) => {
    await projectSvc.deleteProject(id)
    setProjects(prev => prev.filter(x => x.id !== id))
  }, [])

  // ── Derived analytics helpers ──────────────────────────────────────
  const getAttendancePct = useCallback((memberId) => {
    const memberMeetingIds = [...new Set(attendance.filter(a => a.memberId === memberId).map(a => a.meetingId))]
    const present = attendance.filter(a => a.memberId === memberId && a.status === 'Present').length
    return memberMeetingIds.length === 0 ? null : Math.round((present / memberMeetingIds.length) * 100)
  }, [attendance])

  const getDomainStats = useCallback(() => {
    const map = {}
    for (const m of members) {
      if (!map[m.domain]) map[m.domain] = { members: 0, active: 0, projects: 0, completed: 0 }
      map[m.domain].members++
      if (m.isActive) map[m.domain].active++
    }
    for (const p of projects) {
      if (!map[p.domain]) map[p.domain] = { members: 0, active: 0, projects: 0, completed: 0 }
      map[p.domain].projects++
      if (p.status === 'Completed') map[p.domain].completed++
    }
    return map
  }, [members, projects])

  return (
    <AppContext.Provider value={{
      loading,
      members, addMember, updateMember, deleteMember,
      meetings, addMeeting, updateMeeting, deleteMeeting, checkConflict,
      attendance, markAttendance, bulkMarkAttendance,
      projects, addProject, updateProjectStatus, updateProject, deleteProject,
      getAttendancePct, getDomainStats,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
