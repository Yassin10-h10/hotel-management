import { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, CalendarCheck, Check, Plus, SlidersHorizontal } from 'lucide-react';

const money = (value) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
const asDate = (value) => new Date(`${value}T12:00:00`);
const dateKey = (value) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
const formatDate = (value, options = { month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat('en-US', options).format(asDate(value));
const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

const adminSections = [['summary', 'Property summary'], ['reservations', 'Upcoming reservations'], ['rooms', 'Room inventory'], ['movement', 'Today’s movement'], ['guests', 'Guest activity']];
const deskSections = [['movement', 'Arrivals & departures'], ['rooms', 'Room readiness'], ['requests', 'Pending requests'], ['comingDays', 'Coming days']];

export default function Dashboard({ rooms, reservations, setActiveTab, onSelectRoomForBooking, role = 'admin' }) {
  const isDesk = role === 'receptionist';
  const sections = isDesk ? deskSections : adminSections;
  const defaults = isDesk
    ? { movement: true, rooms: true, requests: true, comingDays: true }
    : { summary: true, reservations: true, rooms: true, movement: false, guests: false };
  const storageKey = `ouyy-dashboard-v1-${role}`;
  const [visible, setVisible] = useState(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; } catch { return defaults; }
  });
  const [customizing, setCustomizing] = useState(false);
  const [reservationFilter, setReservationFilter] = useState('All');
  const [reservationQuery, setReservationQuery] = useState('');
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = dateKey(today);
  const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today);
  const active = reservations.filter((record) => record.status !== 'Cancelled');
  const arrivals = active.filter((record) => record.checkIn === todayKey);
  const departures = active.filter((record) => record.checkOut === todayKey);
  const upcoming = active.filter((record) => !['Checked Out'].includes(record.status) && record.checkIn >= todayKey).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const pending = active.filter((record) => record.status === 'Pending').sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const occupied = rooms.filter((room) => room.status === 'Occupied').length;
  const availableRooms = rooms.filter((room) => room.status === 'Available');
  const maintenance = rooms.filter((room) => room.status === 'Maintenance');
  const totalValue = active.reduce((sum, record) => sum + Number(record.totalAmount || 0), 0);
  const occupancy = rooms.length ? Math.round(occupied / rooms.length * 100) : 0;
  const visibleUpcoming = useMemo(() => upcoming.filter((record) => {
    const matchesStatus = reservationFilter === 'All' || record.status === reservationFilter;
    const haystack = `${record.guestName} ${record.id} ${record.roomName} ${record.roomNumber}`.toLowerCase();
    return matchesStatus && haystack.includes(reservationQuery.toLowerCase());
  }), [upcoming, reservationFilter, reservationQuery]);
  const scheduledDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    const key = dateKey(date);
    const events = active.flatMap((record) => [
      ...(record.checkIn === key ? [{ record, kind: 'In' }] : []),
      ...(record.checkOut === key ? [{ record, kind: 'Out' }] : [])
    ]);
    return { date, key, events };
  }).filter((day) => day.events.length);

  const updateVisibility = (id, checked) => setVisible((current) => {
    const next = { ...current, [id]: checked };
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* local storage is optional */ }
    return next;
  });
  const resetView = () => {
    try { localStorage.removeItem(storageKey); } catch { /* local storage is optional */ }
    setVisible(defaults);
  };

  return <div className={`dashboard-workspace reference-dashboard ${isDesk ? 'frontdesk-dashboard' : 'admin-dashboard'}`}>
    <section className="dashboard-titlebar reference-titlebar"><div><p className="dashboard-kicker">{isDesk ? 'FRONT DESK' : 'PROPERTY MANAGEMENT'} <span>·</span> {dateLabel}</p><h1>{isDesk ? 'Today’s service board' : 'Dashboard'}</h1><p>{isDesk ? 'A practical view of the work in front of you.' : 'A clear overview of reservations, rooms and today’s operations.'}</p></div><div className="dashboard-title-actions"><button className="dashboard-customize" onClick={() => setCustomizing((open) => !open)} aria-expanded={customizing}><SlidersHorizontal size={15}/> Customize view</button><button className="dashboard-primary" onClick={() => onSelectRoomForBooking()}><Plus size={16}/> New reservation</button></div></section>

    {customizing && <section className="dashboard-customizer reference-customizer"><div><strong>Dashboard sections</strong><small>Choose what appears in this workspace. Your selection is saved on this device.</small></div><div className="dashboard-options">{sections.map(([id, label]) => <label key={id}><input type="checkbox" checked={visible[id] !== false} onChange={(event) => updateVisibility(id, event.target.checked)}/>{label}</label>)}</div><button onClick={resetView} className="dashboard-reset">Reset view</button></section>}

    {!isDesk && <>
      {visible.summary && <section className="admin-metrics-grid">
        <MetricCard label="Occupied rooms" value={<>{occupied}<small> / {rooms.length}</small></>} note={`${occupancy}% occupancy`} tone="primary" icon={<BedDouble size={17}/>}/>
        <MetricCard label="Ready to assign" value={availableRooms.length} note={`${maintenance.length} marked for maintenance`} tone="accent" icon={<Check size={17}/>}/>
        <MetricCard label="Active booking value" value={money(totalValue)} note={`${active.length} reservations in the ledger`} tone="primary" icon={<CalendarCheck size={17}/>}/>
      </section>}
      <div className="admin-dashboard-grid">
        {visible.reservations && <section className="reference-panel admin-reservation-panel"><PanelHeading kicker="BOOKING LEDGER" title="Upcoming reservations" action="Open all reservations" onAction={() => setActiveTab('reservations')}/>
          <div className="reservation-toolbar"><div className="reservation-filter-tabs">{['All', 'Confirmed', 'Pending'].map((status) => <button key={status} className={reservationFilter === status ? 'active' : ''} onClick={() => setReservationFilter(status)}>{status}<span>{status === 'All' ? upcoming.length : upcoming.filter((record) => record.status === status).length}</span></button>)}</div><label className="reservation-search"><span>⌕</span><input aria-label="Search reservations" value={reservationQuery} onChange={(event) => setReservationQuery(event.target.value)} placeholder="Search reservations"/></label></div>
          <ReservationTable records={visibleUpcoming.slice(0, 5)} onOpen={() => setActiveTab('reservations')}/>
          <button className="reference-panel-footer" onClick={() => setActiveTab('reservations')}>Showing {visibleUpcoming.length} of {upcoming.length} reservations <ArrowRight size={14}/></button>
        </section>}
        {visible.rooms && <section className="reference-panel admin-room-panel"><PanelHeading kicker="ROOMS & SUITES" title="Room inventory" action="Open room list" onAction={() => setActiveTab('rooms')}/><div className="admin-room-list">{rooms.slice(0, 4).map((room) => <button className="admin-room-row" key={room.id} onClick={() => setActiveTab('rooms')}><span className="admin-room-number">{room.number}</span><span className="admin-room-copy"><strong>{room.name}</strong><small>{room.category} · Floor {room.floor}</small></span><StatusBadge status={room.status}/></button>)}</div>{rooms.length > 4 && <button className="reference-panel-footer" onClick={() => setActiveTab('rooms')}>Showing 4 of {rooms.length} rooms <ArrowRight size={14}/></button>}</section>}
      </div>
      {visible.movement && <section className="reference-panel admin-movement-panel"><PanelHeading kicker="TODAY AT A GLANCE" title="Arrivals & departures" action="Open reservations" onAction={() => setActiveTab('reservations')}/><div className="admin-movement-grid"><MovementList title="Arrivals" kind="In" records={arrivals}/><MovementList title="Departures" kind="Out" records={departures}/></div></section>}
      {visible.guests && <section className="reference-panel admin-guests-panel"><PanelHeading kicker="GUEST RELATIONSHIPS" title="Recent guest activity" action="Open guest list" onAction={() => setActiveTab('customers')}/><div className="admin-guest-list">{reservations.slice(0, 4).map((record) => <div key={record.id}><span className="admin-guest-avatar">{initials(record.guestName)}</span><span><strong>{record.guestName}</strong><small>{record.id} · Room {record.roomNumber}</small></span><StatusBadge status={record.status}/></div>)}</div></section>}
    </>}

    {isDesk && <>
      {visible.movement && <section className="frontdesk-flow reference-panel">
        <FlowColumn title="Departures" kicker="CHECK-OUT" records={departures} kind="Out" empty="No departures scheduled today."/>
        <div className="flow-ready"><p className="flow-kicker"><Check size={13}/> READY TO ASSIGN</p><strong>{availableRooms.length}<small> rooms</small></strong><div>{availableRooms.slice(0, 5).map((room) => <button key={room.id} onClick={() => setActiveTab('rooms')}>{room.number}<small>Floor {room.floor}</small></button>)}</div>{maintenance.length > 0 && <small className="maintenance-note">{maintenance.map((room) => `Room ${room.number}`).join(', ')} {maintenance.length === 1 ? 'is' : 'are'} in maintenance</small>}</div>
        <FlowColumn title="Arrivals" kicker="CHECK-IN" records={arrivals} kind="In" empty="No arrivals scheduled today."/>
      </section>}
      <div className="frontdesk-dashboard-grid">
        {visible.rooms && <section className="key-rack-panel"><PanelHeading kicker="HOUSEKEEPING & SERVICE" title="Room readiness · key rack" action="Open room list" onAction={() => setActiveTab('rooms')} dark/>
          <div className="key-rack-floors">{[...new Set(rooms.map((room) => room.floor))].sort((a, b) => b - a).map((floor) => <div className="key-rack-floor" key={floor}><div className="key-rack-floor-label"><small>FLOOR</small><strong>{floor}</strong></div><div className="key-rack-cards">{rooms.filter((room) => room.floor === floor).map((room) => <button className={`key-rack-card ${statusClass(room.status)}`} key={room.id} onClick={() => setActiveTab('rooms')}><span className="key-rack-pin"/><strong>{room.number}</strong><small>{room.name}</small><span className="key-rack-status">{room.status}<em>{room.guest ? room.guest.split(' ')[0] : '—'}</em></span></button>)}</div></div>)}</div>
        </section>}
        <aside className="frontdesk-right-rail">
          {visible.requests && <section className="reference-panel pending-panel"><PanelHeading kicker="FOLLOW-UP" title="Requests awaiting confirmation" action="Review all" onAction={() => setActiveTab('reservations')}/>{pending.length ? pending.slice(0, 3).map((record) => <div className="pending-request" key={record.id}><span className="admin-guest-avatar">{initials(record.guestName)}</span><span><strong>{record.guestName}</strong><small>{record.id} · {formatDate(record.checkIn)} → {formatDate(record.checkOut)} · Room {record.roomNumber}</small></span><StatusBadge status={record.status}/></div>) : <div className="compact-empty">No requests are waiting for confirmation.</div>}<button className="rail-link" onClick={() => setActiveTab('reservations')}>Review all requests <ArrowRight size={13}/></button></section>}
          {visible.comingDays && <section className="reference-panel coming-days-panel"><PanelHeading kicker="SCHEDULE" title="Coming days"/><p className="coming-days-subtitle">Arrivals and departures on the ledger</p>{scheduledDays.map((day) => <div className="coming-day-row" key={day.key}><span className="coming-day-date"><small>{day.date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</small><strong>{day.date.getDate()}</strong></span><div>{day.events.map(({ record, kind }) => <p key={`${record.id}-${kind}`}><b className={kind === 'In' ? 'event-in' : 'event-out'}>{kind}</b><span>{record.guestName} · {record.roomNumber}</span>{record.status === 'Pending' && <em>pending</em>}</p>)}</div></div>)}</section>}
        </aside>
      </div>
    </>}
  </div>;
}

function MetricCard({ label, value, note, tone, icon }) { return <article className={`metric-card metric-${tone}`}><div className="metric-card-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{note}</small></article>; }
function PanelHeading({ kicker, title, action, onAction, dark = false }) { return <div className={`reference-panel-heading ${dark ? 'dark-heading' : ''}`}><div><p>{kicker}</p><h2>{title}</h2></div>{action && <button onClick={onAction}>{action} <ArrowRight size={13}/></button>}</div>; }
function StatusBadge({ status }) { return <span className={`reference-status ${statusClass(status)}`}>{status}</span>; }
function statusClass(status = '') { return status.toLowerCase().replaceAll(' ', '-'); }
function ReservationTable({ records, onOpen }) { return records.length ? <div className="reference-table-scroll"><table className="reference-table"><thead><tr><th>Guest</th><th>Stay</th><th>Room</th><th>Value</th><th>Status</th></tr></thead><tbody>{records.map((record) => <tr key={record.id} onClick={onOpen}><td><strong>{record.guestName}</strong><small>{record.id}</small></td><td>{formatDate(record.checkIn)} → {formatDate(record.checkOut)}</td><td><strong>{record.roomNumber}</strong><small>{record.roomName}</small></td><td>{money(record.totalAmount)}</td><td><StatusBadge status={record.status}/></td></tr>)}</tbody></table></div> : <div className="compact-empty"><CalendarCheck size={16}/> No reservations match your search.</div>; }
function MovementList({ title, kind, records }) { return <div className="admin-movement-list"><div><h3>{title}</h3><span>{records.length}</span></div>{records.length ? records.map((record) => <article key={record.id}><span className={`admin-guest-avatar ${kind === 'Out' ? 'departure-avatar' : ''}`}>{initials(record.guestName)}</span><span><strong>{record.guestName}</strong><small>{record.id} · Room {record.roomNumber}</small></span><StatusBadge status={kind === 'In' ? 'Check-in' : 'Check-out'}/></article>) : <p className="compact-empty">No {title.toLowerCase()} scheduled today.</p>}</div>; }
function FlowColumn({ title, kicker, records, kind, empty }) { return <div className={`frontdesk-flow-column ${kind === 'In' ? 'flow-arrivals' : 'flow-departures'}`}><p className="flow-kicker">{records.length} · {kicker}</p><h2>{title}</h2>{records.length ? records.slice(0, 2).map((record) => <div className="flow-guest" key={record.id}><strong>{record.guestName}</strong><small>{record.id} · Room {record.roomNumber} · {record.roomName}</small><span>{kind === 'In' ? 'Check-in' : 'Check-out'} · {formatDate(kind === 'In' ? record.checkIn : record.checkOut)}</span></div>) : <p className="flow-empty">{empty}</p>}</div>; }
