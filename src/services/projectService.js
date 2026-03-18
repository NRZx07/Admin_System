// ─────────────────────────────────────────────────────────────────────────────
//  PROJECT SERVICE
//  Firebase swap: replace with Firestore collection('projects') calls.
// ─────────────────────────────────────────────────────────────────────────────
import { projects } from './mockData'
import { genId } from '../utils/helpers'

/** GET all projects */
export async function getProjects() {
  return [...projects]
}

/** GET projects by member */
export async function getProjectsByMember(memberId) {
  return projects.filter(p => p.memberId === memberId)
}

/** GET projects by domain */
export async function getProjectsByDomain(domain) {
  return projects.filter(p => p.domain === domain)
}

/** ADD project */
export async function addProject(data) {
  const newProject = { ...data, id: genId('p'), submissionDate: data.submissionDate || '' }
  projects.push(newProject)
  return newProject
}

/** UPDATE project status */
export async function updateProjectStatus(id, status) {
  const proj = projects.find(p => p.id === id)
  if (!proj) throw new Error('Project not found')
  proj.status = status
  if (status !== 'Not Submitted' && !proj.submissionDate) {
    proj.submissionDate = new Date().toISOString().split('T')[0]
  }
  return proj
}

/** UPDATE project (full) */
export async function updateProject(id, data) {
  const idx = projects.findIndex(p => p.id === id)
  if (idx === -1) throw new Error('Project not found')
  projects[idx] = { ...projects[idx], ...data }
  return projects[idx]
}

/** DELETE project */
export async function deleteProject(id) {
  const idx = projects.findIndex(p => p.id === id)
  if (idx === -1) throw new Error('Project not found')
  projects.splice(idx, 1)
  return id
}
