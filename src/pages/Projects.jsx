import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../hooks/useToast'
import {
  Shell, Topbar, Card, Table, Badge, DomainBadge, Avatar,
  Modal, Field, Input, Select, Btn, Confirm, Pagination, Spinner,
  O, PlusIcon, EditIcon, TrashIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { DOMAINS, PROJECT_STATUSES } from '../utils/constants'
import { formatDate } from '../utils/helpers'

const BORDER = '#2a2927'
const PER_PAGE = 8

const EMPTY_FORM = { memberId: '', domain: DOMAINS[0], projectTitle: '', status: 'Not Submitted', submissionDate: '' }

function validate(form) {
  const e = {}
  if (!form.memberId)             e.memberId     = 'Select a member.'
  if (!form.projectTitle.trim())  e.projectTitle = 'Project title is required.'
  return e
}

export default function Projects() {
  const { members, projects, addProject, updateProject, updateProjectStatus, deleteProject, loading } = useApp()
  const { isAdmin } = useAuth()
  const { toast }   = useToast()

  const [search,        setSearch]        = useState('')
  const [domainFilter,  setDomainFilter]  = useState('All')
  const [statusFilter,  setStatusFilter]  = useState('All')
  const [page,          setPage]          = useState(1)

  const [modalOpen,     setModalOpen]     = useState(false)
  const [editTarget,    setEditTarget]    = useState(null)
  const [form,          setForm]          = useState(EMPTY_FORM)
  const [errors,        setErrors]        = useState({})
  const [saving,        setSaving]        = useState(false)

  const [confirmOpen,   setConfirmOpen]   = useState(false)
  const [deleteId,      setDeleteId]      = useState(null)

  // Enriched projects with member name
  const enriched = useMemo(() =>
    projects.map(p => ({ ...p, member: members.find(m => m.id === p.memberId) }))
  , [projects, members])

  const filtered = useMemo(() => {
    return enriched.filter(p => {
      const q = search.toLowerCase()
      const matchSearch  = !q || p.projectTitle.toLowerCase().includes(q) || (p.member?.name || '').toLowerCase().includes(q)
      const matchDomain  = domainFilter === 'All' || p.domain  === domainFilter
      const matchStatus  = statusFilter === 'All' || p.status  === statusFilter
      return matchSearch && matchDomain && matchStatus
    })
  }, [enriched, search, domainFilter, statusFilter])

  const paginated = useMemo(() => filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE), [filtered, page])

  // Status counts for summary pills
  const statusCounts = useMemo(() =>
    PROJECT_STATUSES.reduce((acc, s) => ({ ...acc, [s]: projects.filter(p => p.status === s).length }), {})
  , [projects])

  const openAdd  = () => { setEditTarget(null); setForm(EMPTY_FORM); setErrors({}); setModalOpen(true) }
  const openEdit = (p) => { setEditTarget(p); setForm({ memberId: p.memberId, domain: p.domain, projectTitle: p.projectTitle, status: p.status, submissionDate: p.submissionDate }); setErrors({}); setModalOpen(true) }

  const handleSave = async () => {
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      if (editTarget) {
        await updateProject(editTarget.id, form)
        toast('Project updated.', 'success')
      } else {
        await addProject(form)
        toast('Project added.', 'success')
      }
      setModalOpen(false)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await updateProjectStatus(id, status)
      toast(`Status updated to "${status}".`, 'success')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteProject(deleteId)
      toast('Project deleted.', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setConfirmOpen(false); setDeleteId(null)
    }
  }

  const f = (key) => (e) => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })) }

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title="Projects" search={search} onSearch={v => { setSearch(v); setPage(1) }} searchPlaceholder="Search by title or member…" />

      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>

        {/* Status summary pills */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {PROJECT_STATUSES.map(s => (
            <button key={s}
              onClick={() => { setStatusFilter(prev => prev === s ? 'All' : s); setPage(1) }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: statusFilter === s ? O : '#1a1918', color: statusFilter === s ? '#fff' : '#a09890', border: `1px solid ${statusFilter === s ? O : BORDER}`, cursor: 'pointer' }}>
              {s} ({statusCounts[s]})
            </button>
          ))}
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <select value={domainFilter} onChange={e => { setDomainFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg text-sm" style={{ background: '#1a1918', border: `1px solid ${BORDER}`, color: '#f0ede8' }}>
            <option value="All">All Domains</option>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
          <span className="text-xs" style={{ color: '#6a6460' }}>{filtered.length} project{filtered.length !== 1 ? 's' : ''}</span>
          {isAdmin && <Btn className="ml-auto" onClick={openAdd}><PlusIcon /> Add Project</Btn>}
        </div>

        {/* Table */}
        <Card>
          <Table
            cols={['Member', 'Domain', 'Project Title', 'Status', 'Submitted', ...(isAdmin ? ['Actions'] : [])]}
            data={paginated}
            emptyMsg="No projects found."
            renderRow={(p) => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-neutral-900 transition-colors" style={{ borderColor: BORDER }}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar name={p.member?.name || '?'} size="w-7 h-7" textSize="text-xs" />
                    <span className="text-sm">{p.member?.name || 'Unknown'}</span>
                  </div>
                </td>
                <td className="px-4 py-3"><DomainBadge domain={p.domain} /></td>
                <td className="px-4 py-3 text-sm font-medium">{p.projectTitle}</td>
                <td className="px-4 py-3">
                  {isAdmin ? (
                    <select value={p.status}
                      onChange={e => handleStatusChange(p.id, e.target.value)}
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{ background: '#222120', border: `1px solid ${BORDER}`, color: '#f0ede8', cursor: 'pointer' }}>
                      {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : <Badge label={p.status} />}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#a09890' }}>{formatDate(p.submissionDate)}</td>
                {isAdmin && (
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Btn variant="ghost" className="w-7 h-7 !p-0" onClick={() => openEdit(p)}><EditIcon /></Btn>
                      <Btn variant="ghost" className="w-7 h-7 !p-0" style={{ color: '#ef4444' }}
                        onClick={() => { setDeleteId(p.id); setConfirmOpen(true) }}><TrashIcon /></Btn>
                    </div>
                  </td>
                )}
              </tr>
            )}
          />
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
        </Card>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Project' : 'Add Project'} width="max-w-lg">
        <Field label="Member" error={errors.memberId}>
          <Select value={form.memberId} onChange={f('memberId')} error={errors.memberId}>
            <option value="">Select member…</option>
            {members.filter(m => m.isActive).map(m => <option key={m.id} value={m.id}>{m.name} — {m.domain}</option>)}
          </Select>
        </Field>
        <Field label="Domain">
          <Select value={form.domain} onChange={f('domain')}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Project Title" error={errors.projectTitle}>
          <Input value={form.projectTitle} onChange={f('projectTitle')} placeholder="e.g. E-commerce Platform" error={errors.projectTitle} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <Select value={form.status} onChange={f('status')}>
              {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Submission Date">
            <Input type="date" value={form.submissionDate} onChange={f('submissionDate')} />
          </Field>
        </div>
        <div className="flex gap-2 justify-end mt-2">
          <Btn variant="outline" onClick={() => setModalOpen(false)}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : editTarget ? 'Save Changes' : 'Add Project'}</Btn>
        </div>
      </Modal>

      <Confirm open={confirmOpen} message="Delete this project permanently?"
        onConfirm={handleDelete} onCancel={() => { setConfirmOpen(false); setDeleteId(null) }} />
    </Shell>
  )
}
