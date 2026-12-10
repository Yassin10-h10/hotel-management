import { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, CalendarDays, Check, ChevronRight, CreditCard, Heart, LogOut, Search, UserRound } from 'lucide-react';

const tabs = ['Overview', 'Find a room', 'My stays', 'My profile'];
const dateValue = (value) => new Date(`${value}T12:00:00`);
const prettyDate = (value) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(dateValue(value));

export default function ClientPortal({ user, reservations, rooms, onBook, onLogout, onContactReception }) {
  const [tab, setTab] = useState('Overview');
  const [category, setCategory] = useState('All rooms');
  const [query, setQuery] = useState('');
  const mine = reservations.filter((r) => r.email?.toLowerCase() === user?.email?.toLowerCase());
  const stay = mine.find((r) => !['Cancelled', 'Checked Out'].includes(r.status));
  const selectedRoom = rooms.find((room) => room.number === stay?.roomNumber);
  const filtered = useMemo(() => rooms.filter((r) => (category === 'All rooms' || r.category === category) && `${r.name} ${r.category} ${r.bedType}`.toLowerCase().includes(query.toLowerCase())), [rooms, category, query]);

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const checkIn = stay ? dateValue(stay.checkIn) : today;
  const checkOut = stay ? dateValue(stay.checkOut) : today;
  const totalNights = stay ? Math.max(1, Math.round((checkOut - checkIn) / 86400000)) : 0;
  const nightsIn = stay ? Math.max(0, Math.floor((today - checkIn) / 86400000)) : 0;
  const currentNight = Math.max(1, Math.min(totalNights, nightsIn + 1));
  const remainingDays = stay ? Math.max(0, Math.ceil((checkOut - today) / 86400000)) : 0;
  const progress = stay && today >= checkIn ? Math.min(100, currentNight / totalNights * 100) : 0;

  return <div className="guest-portal guest-reference min-h-screen bg-[#f4f5f5] text-[#18364a]">
    <header className="guest-topbar"><button className="guest-wordmark" onClick={() => setTab('Overview')}><span className="guest-brand-mark">OY</span><span>OUYY<small>HOTEL · AGADIR</small></span></button><nav aria-label="Guest navigation">{tabs.map((name) => <button key={name} onClick={() => setTab(name)} className={tab === name ? 'selected' : ''}>{name}</button>)}</nav><div className="guest-user"><span className="guest-user-avatar">{user?.name?.[0] || 'G'}</span><span>{user?.name || 'Guest'}</span><button onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={16}/></button></div></header>

    <main className="guest-main guest-reference-main">
      {tab === 'Overview' && <>
        <section className="guest-reference-heading"><div><h1>Welcome back, {user?.name?.split(/[ ·]/)[0] || 'Guest'}</h1><p>Your next chapter in Agadir starts here.</p></div><button onClick={() => setTab('Find a room')} className="guest-reference-primary">Discover the rooms <ArrowRight size={15}/></button></section>
        <div className="guest-reference-columns">
          <section className="guest-reference-stay panel-surface">
            <div className="guest-reference-panel-heading"><h2>{stay?.status === 'Checked In' ? 'Your current stay' : 'Your next stay'}</h2><button onClick={() => setTab('My stays')}>View stay details</button></div>
            {stay ? <>
              <div className="guest-reference-stay-body"><div className="guest-reference-room-image"><img src={selectedRoom?.image || rooms[0]?.image} alt={stay.roomName}/></div><div className="guest-reference-stay-info"><p className="guest-reference-reservation"><span><Check size={12}/> {stay.status}</span> Reservation {stay.id}</p><h3>{stay.roomName}</h3><p>Room {stay.roomNumber} · {selectedRoom?.category || 'Residence'} · Floor {selectedRoom?.floor || '—'}</p><div className="guest-reference-stay-actions"><button onClick={() => setTab('My stays')}>Manage booking</button><button onClick={() => setTab('My profile')}>Payments & invoices</button></div></div></div>
              <div className="guest-reference-stats"><div><small>Check-in</small><strong>{prettyDate(stay.checkIn)}</strong></div><div><small>Check-out</small><strong>{prettyDate(stay.checkOut)}</strong></div><div><small>Length of stay</small><strong>{totalNights} nights</strong></div><div><small>Guests</small><strong>{stay.guests || 1} guest{stay.guests === 1 ? '' : 's'}</strong></div></div>
              <div className="guest-reference-progress"><div><span>{stay.status === 'Checked In' ? `Night ${currentNight} of ${totalNights} · tonight, ${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(today)}` : `Arrival · ${prettyDate(stay.checkIn)}`}</span><span>{remainingDays ? `Departure in ${remainingDays} day${remainingDays === 1 ? '' : 's'}` : 'Departure today'}</span></div><div className="guest-progress-track"><i style={{ width: `${progress}%` }}/></div></div>
            </> : <div className="guest-reference-empty"><BedDouble size={23}/><div><h3>Your first stay is waiting.</h3><p>Choose a residence and we’ll take care of the details.</p></div><button onClick={() => setTab('Find a room')}>Explore rooms <ArrowRight size={15}/></button></div>}
          </section>
          <aside className="guest-reference-rail">
            <section className="guest-reference-quick panel-surface"><div className="guest-reference-panel-heading"><h2>Quick access</h2></div><button onClick={() => setTab('My stays')}><CalendarDays size={18}/><span><strong>My reservations</strong><small>{mine.length} stay{mine.length === 1 ? '' : 's'} on file</small></span><ChevronRight size={16}/></button><button onClick={() => setTab('My profile')}><CreditCard size={18}/><span><strong>Payments & invoices</strong><small>Access your stay documents</small></span><ChevronRight size={16}/></button><button onClick={() => setTab('My profile')}><Heart size={18}/><span><strong>Your preferences</strong><small>Help us make it personal</small></span><ChevronRight size={16}/></button></section>
            <section className="guest-reference-help panel-surface"><h2>Need anything during your stay?</h2><p>Our front desk can help with requests, late departures and local recommendations.</p><button onClick={onContactReception}>Contact reception</button></section>
          </aside>
        </div>
      </>}

      {tab === 'Find a room' && <>
        <div className="guest-page-title"><p className="guest-eyebrow">THE COLLECTION</p><h1>Find your room.</h1><p>Every residence has its own character. Find the one that feels right.</p></div>
        <div className="guest-filterbar"><div className="guest-category-tabs">{['All rooms', ...new Set(rooms.map((r) => r.category))].map((name) => <button key={name} className={category === name ? 'active' : ''} onClick={() => setCategory(name)}>{name}</button>)}</div><label><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search rooms"/></label></div>
        <div className="guest-room-grid">{filtered.map((room) => <article className="guest-room-card" key={room.id}><div className="guest-room-photo"><img src={room.image} alt={room.name}/><span>{room.category}</span></div><div className="guest-room-info"><p className="guest-room-meta">{room.size} <i/> {room.bedType} <i/> Up to {room.capacity} guests</p><h2>{room.name}</h2><p>{room.description}</p><div className="guest-room-footer"><span><b>€{room.price}</b> / night</span><button disabled={room.status !== 'Available'} onClick={() => onBook(room.number)}>{room.status === 'Available' ? 'Choose this room' : 'Unavailable'} <ArrowRight size={14}/></button></div></div></article>)}</div>
      </>}

      {tab === 'My stays' && <><div className="guest-page-title"><p className="guest-eyebrow">YOUR JOURNEYS</p><h1>My stays.</h1><p>All your OUYY reservations, together in one place.</p></div>{mine.length ? <div className="guest-stay-list">{mine.map((reservation) => { const room = rooms.find((item) => item.number === reservation.roomNumber); return <article key={reservation.id}><img src={room?.image} alt={reservation.roomName}/><div><p className="guest-eyebrow">{reservation.id} · {reservation.status}</p><h2>{reservation.roomName}</h2><p>{prettyDate(reservation.checkIn)} — {prettyDate(reservation.checkOut)} · {reservation.guests || 1} guests</p></div><strong>€{reservation.totalAmount}</strong></article>; })}</div> : <div className="guest-reference-empty panel-surface"><BedDouble size={23}/><div><h3>No stays booked yet.</h3><p>Explore the residences to plan your first visit.</p></div><button onClick={() => setTab('Find a room')}>Browse rooms <ArrowRight size={15}/></button></div>}</>}

      {tab === 'My profile' && <><div className="guest-page-title"><p className="guest-eyebrow">YOUR DETAILS</p><h1>My profile.</h1><p>Your details and preferences help us make each visit feel personal.</p></div><section className="guest-profile-card"><div className="guest-profile-mark"><UserRound size={24}/></div><div><p className="guest-eyebrow">GUEST ACCOUNT</p><h2>{user?.name || 'Guest'}</h2><p>{user?.email}</p></div></section><section className="guest-profile-card"><CreditCard size={21}/><div><p className="guest-eyebrow">PAYMENTS & INVOICES</p><h2>Stay documents</h2><p>Invoices and payment records will appear here after your stay is booked.</p></div></section></>}
    </main>
    <footer className="guest-footer">OUYY <span>·</span> HERE WHEN YOU NEED US</footer>
  </div>;
}
