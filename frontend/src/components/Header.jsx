import { Menu, PanelLeft, PanelLeftClose, Plus, LogOut, Home } from 'lucide-react';

export default function Header({ setMobileOpen, sidebarHidden, onToggleSidebar, onOpenBooking, currentUser, onBackHome, onLogout }) {
  return (
    <header className="admin-header workspace-toolbar" data-space={currentUser?.space}>
      <div className="flex min-w-0 items-center gap-3">
        <button className="admin-sidebar-toggle" aria-label={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'} title={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'} aria-pressed={!sidebarHidden} onClick={onToggleSidebar}>
          {sidebarHidden ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <button className="admin-mobile-toggle" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
          <Menu size={22} />
        </button>
        <div className="workspace-toolbar-label"><span>OUYY</span><strong>{currentUser?.space === 'admin' ? 'Administration' : 'Front desk'}</strong></div>
      </div>
      <div className="admin-header-actions">
        <button onClick={onBackHome} className="hidden items-center gap-2 rounded-lg border border-[#dde3e7] px-3 py-2 text-xs font-semibold text-[#34434e] transition hover:bg-[#f2f4f6] sm:inline-flex">
          <Home size={15} /> Website
        </button>
        <button onClick={onOpenBooking} className="inline-flex items-center gap-2 rounded-lg bg-[#18364a] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#547b96] sm:px-4">
          <Plus size={15} /> <span className="hidden sm:inline">New reservation</span><span className="sm:hidden">New</span>
        </button>
        <div className="admin-header-user">
          <span className="admin-avatar">{currentUser?.name?.split(' ').map((part) => part[0]).slice(0, 2).join('') || 'CA'}</span>
          <div><p>{currentUser?.name || 'Concierge'}</p><small>{currentUser?.role || 'Hotel staff'}</small></div>
        </div>
        <button onClick={onLogout} title="Sign out" aria-label="Sign out" className="rounded-lg p-2 text-[#818b93] transition hover:bg-[#f2f4f6] hover:text-[#18364a]"><LogOut size={17} /></button>
      </div>
    </header>
  );
}
