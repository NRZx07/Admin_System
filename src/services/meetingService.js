// ─────────────────────────────────────────────────────────────────────────────
//  MEETING SERVICE
//  Firebase swap: replace each function with Firestore collection('meetings') calls.
// ─────────────────────────────────────────────────────────────────────────────
import { meetings } from './mockData'
import { genId } from '../utils/helpers'

/** GET all meetings */
export async function getMeetings() {
  return [...meetings]
}

/** GET meetings for a domain */
export async function getMeetingsByDomain(domain) {
  return meetings.filter(m => m.domain === domain)
}

/**
 * CHECK conflict — same domain, same date, within 60 min window
 * Firebase: query(collection(db,'meetings'), where('domain','==',domain), where('date','==',date))
 */
export async function checkConflict(date, time, domain, excludeId = null) {
  const [nh, nm] = time.split(':').map(Number)
  const newMins = nh * 60 + nm
  return meetings.filter(m => {
    if (m.id === excludeId || m.domain !== domain || m.date !== date) return false
    const [mh, mm] = m.time.split(':').map(Number)
    return Math.abs(mh * 60 + mm - newMins) < 60
  })
}

/** ADD meeting */
export async function addMeeting(data) {
  const newMeeting = { ...data, id: genId('mt') }
  meetings.push(newMeeting)
  return newMeeting
}

/** UPDATE meeting */
export async function updateMeeting(id, data) {
  const idx = meetings.findIndex(m => m.id === id)
  if (idx === -1) throw new Error('Meeting not found')
  meetings[idx] = { ...meetings[idx], ...data }
  return meetings[idx]
}

/** DELETE meeting */
export async function deleteMeeting(id) {
  const idx = meetings.findIndex(m => m.id === id)
  if (idx === -1) throw new Error('Meeting not found')
  meetings.splice(idx, 1)
  return id
}
