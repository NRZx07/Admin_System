import { useNavigate } from 'react-router-dom'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Avatar, O, ODIM, SidebarLink, GridIcon, UsersIcon, CalIcon, FolderIcon, BarIcon, CheckIcon, ShieldIcon } from './UI'

const BORDER = '#2a2927'

export default function Sidebar() {
  const { user, isAdmin, isLead } = useAuth()
  const nav = useNavigate()

  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 py-4 border-b" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: O }}>
            <ShieldIcon />
          </div>
          <div>
            <div className="font-bold text-sm leading-tight" style={{ fontFamily: 'Syne' }}>TechClub</div>
            <div className="text-xs font-semibold tracking-widest uppercase" style={{ color: O }}>Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        <SidebarLink to="/dashboard"  icon={GridIcon}   label="Dashboard"    />
        {isLead && (
          <SidebarLink to="/members"  icon={UsersIcon}  label="Members"      />
        )}
        <SidebarLink to="/attendance" icon={CalIcon}    label="Attendance"   />
        <SidebarLink to="/projects"   icon={FolderIcon} label="Projects"     />
        <SidebarLink to="/meetings"   icon={CheckIcon}  label="Meetings"     />
        {isAdmin && (
          <SidebarLink to="/analytics" icon={BarIcon}  label="Analytics"    />
        )}
      </nav>

      {/* User */}
      <div className="p-3 border-t" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg" style={{ background: '#222120' }}>
          <Avatar name={user?.name || ''} size="w-8 h-8" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate">{user?.name}</div>
            <div className="text-xs truncate" style={{ color: O }}>{user?.role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
