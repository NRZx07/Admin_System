import { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../hooks/useToast'
import {
  Shell, Topbar, Card, Table, Badge, DomainBadge,
  Modal, Field, Input, Select, Textarea, Btn, Confirm, Spinner,
  O, ODIM, PlusIcon, EditIcon, TrashIcon, WarnIcon, ClockIcon,
} from '../components/UI'
import Sidebar from '../components/Sidebar'
import { DOMAINS } from '../utils/constants'
import { formatDate, formatTime } from '../utils/helpers'

const BORDER = '#2a2927'

const EMPTY_FORM = { title: '', domain: DOMAINS[0], date: '', time: '', description: '' }

function validate(form) {
  const e = {}
  if (!form.title.trim()) e.title = 'Title is required.'
  if (!form.date)         e.date  = 'Date is required.'
  if (!form.time)         e.time  = 'Time is required.'
  return e
}

export default function Meetings() {
  const { meetings, members, addMeeting, updateMeeting, deleteMeeting, checkConflict, loading } = useApp()
  const { user, isAdmin, isLead } = useAuth()
  const { toast } = useToast()

  const [search,       setSearch]       = useState('')
  const [domainFilter, setDomainFilter] = useState('All')
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editTarget,   setEditTarget]   = useState(null)
  const [form,         setForm]         = useState(EMPTY_FORM)
  const [errors,       setErrors]       = useState({})
  const [conflict,     setConflict]     = useState([])
  const [saving,       setSaving]       = useState(false)
  const [confirmOpen,  setConfirmOpen]  = useState(false)
  const [deleteId,     setDeleteId]     = useState(null)

  // Visible meetings
  const myMember = useMemo(() => members.find(m => m.id === user?.uid), [members, user])
  const visibleMeetings = useMemo(() => {
    const sorted = [...meetings].sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time))
    return sorted.filter(m => {
      const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase()) || m.domain.toLowerCase().includes(search.toLowerCase())
      const matchDomain = domainFilter === 'All' || m.domain === domainFilter
      return matchSearch && matchDomain
    })
  }, [meetings, search, domainFilter])

  // Check conflict live as form changes
  const checkLiveConflict = async (date, time, domain, excludeId) => {
    if (date && time && domain) {
      const conflicts = await checkConflict(date, time, domain, excludeId)
      setConflict(conflicts)
    } else {
      setConflict([])
    }
  }

  const updateField = (key) => async (e) => {
    const val = e.target.value
    const updated = { ...form, [key]: val }
    setForm(updated)
    setErrors(p => ({ ...p, [key]: '' }))
    await checkLiveConflict(updated.date, updated.time, updated.domain, editTarget?.id)
  }

  const openAdd  = () => { setEditTarget(null); setForm(EMPTY_FORM); setErrors({}); setConflict([]); setModalOpen(true) }
  const openEdit = (m) => { setEditTarget(m); setForm({ title: m.title, domain: m.domain, date: m.date, time: m.time, description: m.description }); setErrors({}); setConflict([]); setModalOpen(true) }

  const handleSave = async () => {
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    if (conflict.length) {
      toast('Resolve the scheduling conflict before saving.', 'error')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, createdBy: user?.uid }
      if (editTarget) {
        await updateMeeting(editTarget.id, payload)
        toast('Meeting updated.', 'success')
      } else {
        await addMeeting(payload)
        toast('Meeting scheduled!', 'success')
      }
      setModalOpen(false)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteMeeting(deleteId)
      toast('Meeting deleted.', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setConfirmOpen(false); setDeleteId(null)
    }
  }

  if (loading) return <Shell sidebar={<Sidebar />}><Spinner /></Shell>

  return (
    <Shell sidebar={<Sidebar />}>
      <Topbar title="Meetings" search={search} onSearch={setSearch} searchPlaceholder="Search meetings…" />

      <div className="flex-1 p-5 overflow-y-auto" style={{ background: '#111110' }}>

        {/* Filter + add */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <select value={domainFilter} onChange={e => setDomainFilter(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm" style={{ background: '#1a1918', border: `1px solid ${BORDER}`, color: '#f0ede8' }}>
            <option value="All">All Domains</option>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
          <span className="text-xs" style={{ color: '#6a6460' }}>{visibleMeetings.length} meeting{visibleMeetings.length !== 1 ? 's' : ''}</span>
          {isLead && <Btn className="ml-auto" onClick={openAdd}><PlusIcon /> Schedule Meeting</Btn>}
        </div>

        {/* Grid cards */}
        {visibleMeetings.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-4xl mb-3 opacity-30">📅</div>
            <p className="text-sm" style={{ color: '#6a6460' }}>No meetings found.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {visibleMeetings.map(m => {
              const creator = members.find(mb => mb.id === m.createdBy)
              const isPast  = new Date(m.date + 'T' + m.time) < new Date()
              return (
                <Card key={m.id} className="p-4 transition-all hover:border-orange-600">
                  <div className="flex items-start justify-between mb-2">
                    <DomainBadge domain={m.domain} />
                    {isPast && <Badge label="Past" type="neutral" />}
                  </div>
                  <h3 className="font-semibold text-sm mb-2 leading-snug">{m.title}</h3>
                  {m.description && <p className="text-xs mb-3 line-clamp-2" style={{ color: '#a09890' }}>{m.description}</p>}
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: '#6a6460' }}>
                      <span>📅</span> {formatDate(m.date)}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: '#6a6460' }}>
                      <span>🕐</span> {formatTime(m.time)}
                    </div>
                    {creator && <div className="flex items-center gap-1.5 text-xs" style={{ color: '#6a6460' }}>
                      <span>👤</span> {creator.name}
                    </div>}
                  </div>
                  {isLead && (
                    <div className="flex gap-1.5 pt-3 border-t" style={{ borderColor: BORDER }}>
                      <Btn variant="outline" className="flex-1 !py-1.5 text-xs" onClick={() => openEdit(m)}><EditIcon /> Edit</Btn>
                      {isAdmin && (
                        <Btn variant="danger" className="!py-1.5 text-xs !px-3" onClick={() => { setDeleteId(m.id); setConfirmOpen(true) }}><TrashIcon /></Btn>
                      )}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Schedule / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Meeting' : 'Schedule New Meeting'} width="max-w-lg">
        <Field label="Meeting Title" error={errors.title}>
          <Input value={form.title} onChange={updateField('title')} placeholder="e.g. Weekly Web Dev Sync" error={errors.title} />
        </Field>
        <Field label="Domain">
          <Select value={form.domain} onChange={updateField('domain')}>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" error={errors.date}>
            <Input type="date" value={form.date} onChange={updateField('date')} error={errors.date} />
          </Field>
          <Field label="Time" error={errors.time}>
            <Input type="time" value={form.time} onChange={updateField('time')} error={errors.time} />
          </Field>
        </div>

        {/* Live conflict alert */}
        {conflict.length > 0 && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg mb-4"
            style={{ background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.3)' }}>
            <span style={{ color: '#f87171', marginTop: 1 }}><WarnIcon /></span>
            <div>
              <div className="text-xs font-semibold mb-1" style={{ color: '#f87171' }}>Scheduling Conflict Detected</div>
              {conflict.map(c => (
                <div key={c.id} className="text-xs" style={{ color: '#a09890' }}>
                  "{c.title}" is already scheduled at {formatTime(c.time)} on {formatDate(c.date)}
                </div>
              ))}
            </div>
          </div>
        )}

        <Field label="Description (optional)">
          <Textarea value={form.description} onChange={updateField('description')} placeholder="Agenda, objectives, notes…" rows={3} />
        </Field>
        <div className="flex gap-2 justify-end mt-2">
          <Btn variant="outline" onClick={() => setModalOpen(false)}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving || conflict.length > 0}>
            {saving ? 'Saving…' : editTarget ? 'Save Changes' : 'Confirm Schedule'}
          </Btn>
        </div>
      </Modal>

      <Confirm open={confirmOpen} message="Delete this meeting permanently?"
        onConfirm={handleDelete} onCancel={() => { setConfirmOpen(false); setDeleteId(null) }} />
    </Shell>
  )
}
