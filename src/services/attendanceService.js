// ─────────────────────────────────────────────────────────────────────────────
//  ATTENDANCE SERVICE
//  Firebase swap: replace with Firestore collection('attendance') calls.
// ─────────────────────────────────────────────────────────────────────────────
import { attendance } from './mockData'
import { genId } from '../utils/helpers'

/** GET all attendance records */
export async function getAttendance() {
  return [...attendance]
}

/** GET records for a specific meeting */
export async function getAttendanceByMeeting(meetingId) {
  return attendance.filter(a => a.meetingId === meetingId)
}

/** GET records for a specific member */
export async function getAttendanceByMember(memberId) {
  return attendance.filter(a => a.memberId === memberId)
}

/**
 * MARK / UPDATE attendance for one member in a meeting
 * If record exists → update, else → add
 */
export async function markAttendance(memberId, meetingId, date, status) {
  const existing = attendance.find(a => a.memberId === memberId && a.meetingId === meetingId)
  if (existing) {
    existing.status = status
    return existing
  }
  const record = { id: genId('a'), memberId, meetingId, date, status }
  attendance.push(record)
  return record
}

/** BULK mark — receives array of { memberId, status } for one meeting */
export async function bulkMarkAttendance(meetingId, date, records) {
  const results = []
  for (const { memberId, status } of records) {
    const r = await markAttendance(memberId, meetingId, date, status)
    results.push(r)
  }
  return results
}
