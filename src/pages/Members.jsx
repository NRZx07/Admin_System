import { useState, useMemo, useCallback } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../hooks/useToast'
import {
  Shell, Topbar, Card, Table, Badge, DomainBadge, Avatar,
  Modal, Field, Input, Select, Btn, Confirm, Pagination, Spinner, Empty,
  O, PlusIcon, EditIcon, TrashIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { DOMAINS, ROLES } from '../utils/constants'
import { formatDate } from '../utils/helpers'

const BORDER = '#2a2927'
const PER_PAGE = 8

const EMPTY_FORM = { name: '', email: '', phone: '', domain: DOMAINS[0], role: 'Member', joinDate: '', isActive: true }

function validate(form) {
  const e = {}
  if (!form.name.trim())               e.name  = 'Name is required.'
  if (!form.email.trim())              e.email = 'Email is required.'
  else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.'
  if (!form.phone.trim())              e.phone = 'Phone is required.'
  else if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a 10-digit phone number.'
  if (!form.joinDate)                  e.joinDate = 'Join date is required.'
  return e
}

export default function Members() {
  const { members, addMember, updateMember, deleteMember, loading } = useApp()
  const { isAdmin } = useAuth()
  const { toast }   = useToast()

  const [search,      setSearch]      = useState('')
  const [domainFilter,setDomainFilter]= useState('All')
  const [roleFilter,  setRoleFilter]  = useState('All')
  const [page,        setPage]        = useState(1)

  const [modalOpen,   setModalOpen]   = useState(false)
  const [editTarget,  setEditTarget]  = useState(null)
  const [form,        setForm]        = useState(EMPTY_FORM)
  const [errors,      setErrors]      = useState({})
  const [saving,      setSaving]      = useState(false)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteId,    setDeleteId]    = useState(null)

  // ── Filtered + paginated members ──────────────────────────────────
  const filtered = useMemo(() => {
    return members.filter(m => {
      const q = search.toLowerCase()
      const matchSearch = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.phone.includes(q)
      const matchDomain = domainFilter === 'All' || m.domain === domainFilter
      const matchRole   = roleFilter   === 'All' || m.role   === roleFilter
      return matchSearch && matchDomain && matchRole
    })
  }, [members, search, domainFilter, roleFilter])

  const paginated = useMemo(() => filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE), [filtered, page])

  // ── Handlers ──────────────────────────────────────────────────────
  const openAdd = () => { setEditTarget(null); setForm(EMPTY_FORM); setErrors({}); setModalOpen(true) }
  const openEdit = (m) => { setEditTarget(m); setForm({ name: m.name, email: m.email, phone: m.phone, domain: m.domain, role: m.role, joinDate: m.joinDate, isActive: m.isActive }); setErrors({}); setModalOpen(true) }

  const handleSave = async () => {
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      if (editTarget) {
        await updateMember(editTarget.id, form)
        toast('Member updated successfully.', 'success')
      } else {
        await addMember(form)
        toast('Member added successfully.', 'success')
      }
      setModalOpen(false)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = useCallback(async () => {
    try {
      await deleteMember(deleteId)
      toast('Member deleted.', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setConfirmOpen(false)
      setDeleteId(null)
    }
  }, [deleteId, deleteMember, toast])

  const f = (key) => (e) => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: '' })) }

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title="Members" search={search} onSearch={v => { setSearch(v); setPage(1) }} searchPlaceholder="Search by name, email, phone…" />

      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>

        {/* Filter bar */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <select value={domainFilter} onChange={e => { setDomainFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg text-sm" style={{ background: '#1a1918', border: `1px solid ${BORDER}`, color: '#f0ede8' }}>
            <option value="All">All Domains</option>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg text-sm" style={{ background: '#1a1918', border: `1px solid ${BORDER}`, color: '#f0ede8' }}>
            <option value="All">All Roles</option>
            {ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
          <span className="text-xs ml-1" style={{ color: '#6a6460' }}>{filtered.length} member{filtered.length !== 1 ? 's' : ''}</span>
          {isAdmin && (
            <Btn className="ml-auto" onClick={openAdd}><PlusIcon /> Add Member</Btn>
          )}
        </div>

        {/* Table */}
        <Card>
          <Table
            cols={['Member', 'Email', 'Phone', 'Domain', 'Role', 'Joined', 'Status', ...(isAdmin ? ['Actions'] : [])]}
            data={paginated}
            emptyMsg="No members match your filters."
            renderRow={(m) => (
              <tr key={m.id} className="border-b last:border-0 hover:bg-neutral-900 transition-colors" style={{ borderColor: BORDER }}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={m.name} size="w-8 h-8" />
                    <span className="text-sm font-medium">{m.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#a09890' }}>{m.email}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#a09890' }}>{m.phone}</td>
                <td className="px-4 py-3"><DomainBadge domain={m.domain} /></td>
                <td className="px-4 py-3"><Badge label={m.role} /></td>
                <td className="px-4 py-3 text-xs" style={{ color: '#a09890' }}>{formatDate(m.joinDate)}</td>
                <td className="px-4 py-3"><Badge label={m.isActive ? 'Active' : 'Inactive'} /></td>
                {isAdmin && (
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Btn variant="ghost" className="w-7 h-7 !p-0" title="Edit" onClick={() => openEdit(m)}><EditIcon /></Btn>
                      <Btn variant="ghost" className="w-7 h-7 !p-0" title="Delete" style={{ color: '#ef4444' }}
                        onClick={() => { setDeleteId(m.id); setConfirmOpen(true) }}><TrashIcon /></Btn>
                    </div>
                  </td>
                )}
              </tr>
            )}
          />
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
        </Card>
      </div>

      {/* Add / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Member' : 'Add Member'} width="max-w-xl">
        <div className="grid grid-cols-2 gap-x-4">
          <Field label="Full Name" error={errors.name}>
            <Input value={form.name} onChange={f('name')} placeholder="Alex Rivera" error={errors.name} />
          </Field>
          <Field label="Email" error={errors.email}>
            <Input type="email" value={form.email} onChange={f('email')} placeholder="alex@techclub.io" error={errors.email} />
          </Field>
          <Field label="Phone (10 digits)" error={errors.phone}>
            <Input value={form.phone} onChange={f('phone')} placeholder="9876543210" error={errors.phone} />
          </Field>
          <Field label="Join Date" error={errors.joinDate}>
            <Input type="date" value={form.joinDate} onChange={f('joinDate')} error={errors.joinDate} />
          </Field>
          <Field label="Domain">
            <Select value={form.domain} onChange={f('domain')}>
              {DOMAINS.map(d => <option key={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Role">
            <Select value={form.role} onChange={f('role')}>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.isActive ? 'Active' : 'Inactive'} onChange={e => setForm(p => ({ ...p, isActive: e.target.value === 'Active' }))}>
              <option>Active</option>
              <option>Inactive</option>
            </Select>
          </Field>
        </div>
        <div className="flex gap-2 justify-end mt-2">
          <Btn variant="outline" onClick={() => setModalOpen(false)}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : editTarget ? 'Save Changes' : 'Add Member'}</Btn>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Confirm
        open={confirmOpen}
        message="Are you sure you want to delete this member? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => { setConfirmOpen(false); setDeleteId(null) }}
      />
    </Shell>
  )
}
