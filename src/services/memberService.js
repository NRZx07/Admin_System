// ─────────────────────────────────────────────────────────────────────────────
//  MEMBER SERVICE
//  Currently uses in-memory mock array.
//  TO INTEGRATE FIREBASE FIRESTORE:
//    import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore'
//    import { db } from '../firebase/config'
//    Replace each function body with the corresponding Firestore call.
// ─────────────────────────────────────────────────────────────────────────────
import { members } from './mockData'
import { genId } from '../utils/helpers'

/** GET all members  →  Firebase: getDocs(collection(db, 'users')) */
export async function getMembers() {
  return [...members]
}

/** GET single member by id  →  Firebase: getDoc(doc(db, 'users', id)) */
export async function getMemberById(id) {
  return members.find(m => m.id === id) || null
}

/** ADD member  →  Firebase: addDoc(collection(db, 'users'), data) */
export async function addMember(data) {
  const newMember = { ...data, id: genId('m'), isActive: true }
  members.push(newMember)
  return newMember
}

/** UPDATE member  →  Firebase: updateDoc(doc(db, 'users', id), data) */
export async function updateMember(id, data) {
  const idx = members.findIndex(m => m.id === id)
  if (idx === -1) throw new Error('Member not found')
  members[idx] = { ...members[idx], ...data }
  return members[idx]
}

/** DELETE member  →  Firebase: deleteDoc(doc(db, 'users', id)) */
export async function deleteMember(id) {
  const idx = members.findIndex(m => m.id === id)
  if (idx === -1) throw new Error('Member not found')
  members.splice(idx, 1)
  return id
}
