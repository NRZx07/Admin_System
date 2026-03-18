// ─────────────────────────────────────────────────────────────────────────────
//  AUTH SERVICE
//  Currently uses in-memory mock.
//  TO INTEGRATE FIREBASE:
//    import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
//    import { auth } from '../firebase/config'
//    Then replace each function body.
// ─────────────────────────────────────────────────────────────────────────────
import { loginAccounts, members } from './mockData'

/**
 * Login user
 * Firebase version: return signInWithEmailAndPassword(auth, email, password)
 */
export async function loginUser(email, password) {
  // --- replace below with Firebase Auth ---
  const account = loginAccounts.find(a => a.email === email && a.password === password)
  if (!account) throw new Error('Invalid email or password.')
  const member = members.find(m => m.id === account.memberId)
  return { uid: account.memberId, email: account.email, role: account.role, name: member?.name || email }
}

/**
 * Logout user
 * Firebase version: return signOut(auth)
 */
export async function logoutUser() {
  // --- replace below with: return signOut(auth) ---
  return Promise.resolve()
}
