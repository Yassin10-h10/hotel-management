import { BedDouble, CalendarDays, LayoutDashboard, Users, X, Plus, Hotel } from 'lucide-react';

const items = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'rooms', label: 'Rooms & suites', Icon: BedDouble },
  { id: 'reservations', label: 'Reservations', Icon: CalendarDays },
  { id: 'customers', label: 'Guests', Icon: Users }
];

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen, onOpenBooking, role, currentUser }) {
  const select = (id) => { setActiveTab(id); setMobileOpen(false); };
  const visibleItems = items;
  return (
    <>
      <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className={`admin-mobile-overlay ${mobileOpen ? 'open' : ''}`} />
      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <span className="admin-brand-mark"><Hotel size={20} /></span>
          <span><strong>OUYY</strong><small>{role === 'admin' ? 'ADMINISTRATION' : 'FRONT DESK'}</small></span>
          <button className="ml-auto text-[#8a949c] md:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <p className="admin-nav-label">{role === 'admin' ? 'Management' : 'Daily operations'}</p>
        <nav className="admin-nav" aria-label="Main navigation">
          {visibleItems.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => select(id)} className={`admin-nav-item ${activeTab === id ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /> <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="admin-side-footer">
          <button onClick={onOpenBooking} className="admin-sidebar-create"><Plus size={16} /> Create reservation</button>
          <div className="admin-profile"><span className="admin-avatar">{currentUser?.name?.split(' ').map((part) => part[0]).slice(0, 2).join('') || 'CA'}</span><span className="admin-profile-copy"><strong>{currentUser?.name || 'Hotel team'}</strong><small>{currentUser?.role || 'Hotel staff'}</small></span></div>
        </div>
      </aside>
    </>
  );
}
