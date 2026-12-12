import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Reservations from './pages/Reservations';
import Customers from './pages/Customers';
import ClientPortal from './pages/ClientPortal';
import ContactUs from './pages/ContactUS';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { INITIAL_ROOMS, INITIAL_RESERVATIONS, INITIAL_CUSTOMERS } from './data';
import { createMyReservation, createReservation, createRoom, fetchClients, fetchMyReservations, fetchReservations, fetchRooms, saveReservationStatus, saveRoomPrice, saveRoomStatus } from './services/hotelApi';
import api from './services/api';

const dateAfter = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const loadRooms = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('maison-rooms') || 'null');
    if (Array.isArray(saved)) return saved;
  } catch { /* Use the starter inventory when local storage is unavailable. */ }
  return INITIAL_ROOMS;
};

export default function App({ initialViewMode = 'home' }) {
  const [viewMode, setViewMode] = useState(initialViewMode);
  const [contactReturnMode, setContactReturnMode] = useState('home');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(() => {
    try { return localStorage.getItem('ouyy-sidebar-hidden') === 'true'; } catch { return false; }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const [rooms, setRooms] = useState(loadRooms);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [apiError, setApiError] = useState('');

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    guestName: '',
    email: '',
    roomNumber: '101',
    checkIn: dateAfter(1),
    checkOut: dateAfter(4),
    guests: 2,
    status: 'Confirmed',
    notes: ''
  });

  const openBookingWithRoom = (roomNumber = '101') => {
    setBookingError('');
    const nextRoomNumber = roomNumber || rooms.find((room) => room.status === 'Available')?.number || '101';
    const nextRoom = rooms.find((room) => String(room.number) === String(nextRoomNumber));
    setBookingForm((prev) => ({
      ...prev,
      guestName: viewMode === 'client' ? currentUser?.name || '' : prev.guestName,
      email: viewMode === 'client' ? currentUser?.email || '' : prev.email,
      roomNumber: nextRoomNumber,
      guests: Math.min(prev.guests, nextRoom?.capacity || 1)
    }));
    setBookingModalOpen(true);
  };

  const handleLoginSuccess = (userObj) => {
    setCurrentUser(userObj);
    setIsAuthenticated(true);
    setViewMode(userObj.space === 'client' ? 'client' : 'staff');
    setActiveTab('dashboard');
    setApiError('');
    if (userObj.space !== 'client') {
      Promise.all([fetchRooms(), fetchReservations(), fetchClients()]).then(([nextRooms, nextReservations, nextClients]) => {
        const clientsById = new Map(nextClients.map((client) => [String(client.id), client]));
        setRooms(nextRooms); setReservations(nextReservations.map((reservation) => ({ ...reservation, email: reservation.email || clientsById.get(String(reservation.clientId))?.email || '' }))); setCustomers(nextClients);
      }).catch((error) => {
        setApiError(error.message || 'Could not load hotel data from Laravel.');
        setRooms([]); setReservations([]); setCustomers([]);
      });
    } else {
      setCustomers([]);
      fetchRooms()
        .then(setRooms)
        .catch((error) => { setApiError(error.message || 'Could not load rooms from Laravel.'); setRooms([]); });
      fetchMyReservations()
        .then(setReservations)
        .catch((error) => { setApiError(error.message || 'Could not load your reservations.'); setReservations([]); });
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('ouyy-api-token')) return;
    api.get('/api/user').then((response) => {
      const user = response.data;
      handleLoginSuccess({ name: user.name, email: user.email, space: user.role, role: user.role });
    }).catch(() => api.setToken(null));
  }, []);

  const handleLogout = () => {
    api.post('/api/logout').catch(() => {});
    api.setToken(null);
    setIsAuthenticated(false);
    setCurrentUser(null);
    setViewMode('home');
  };

  const toggleSidebar = () => setSidebarHidden((hidden) => {
    const next = !hidden;
    try { localStorage.setItem('ouyy-sidebar-hidden', String(next)); } catch { /* Keep the preference for this session. */ }
    return next;
  });

  const updateRoomStatus = async (roomId, newStatus) => {
    const room = rooms.find((item) => item.id === roomId);
    if (!room) return false;
    try {
      await saveRoomStatus(room, newStatus);
      setRooms((prev) => prev.map((item) => item.id === roomId ? { ...item, status: newStatus, guest: newStatus === 'Available' ? null : item.guest } : item));
      return true;
    } catch (error) { setApiError(error.message); return false; }
  };

  const updateRoomPrice = async (roomId, price) => {
    const nextPrice = Number(price);
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) return false;
    const selected = rooms.find((room) => room.id === roomId);
    if (!selected) return false;
    try { await saveRoomPrice(selected, nextPrice); setRooms((prev) => prev.map((room) => room.roomTypeId === selected.roomTypeId ? { ...room, price: nextPrice } : room)); return true; }
    catch (error) { setApiError(error.message); return false; }
  };

  const addRoom = async (details) => {
    const number = String(details.number).trim();
    if (!number || rooms.some((room) => String(room.number) === number)) return false;
    const newRoom = {
      ...details,
      id: `room-${Date.now()}`,
      number,
      floor: Number(details.floor),
      price: Number(details.price),
      capacity: Number(details.capacity),
      status: 'Available',
      size: details.size || 'New residence',
      bedType: details.bedType || 'King Bed',
      description: details.description || 'A new OUYY residence.',
      amenities: [],
      image: INITIAL_ROOMS[0].image,
      guest: null
    };
    if (![newRoom.floor, newRoom.price, newRoom.capacity].every(Number.isFinite) || newRoom.price <= 0 || newRoom.capacity <= 0) return false;
    try { const saved = await createRoom(newRoom, rooms); setRooms((prev) => [...prev, saved]); return true; }
    catch (error) { setApiError(error.message); return false; }
  };

  const updateReservationStatus = async (resId, newStatus) => {
    const targetRes = reservations.find((reservation) => reservation.id === resId);
    if (!targetRes) return;
    try {
      await saveReservationStatus(targetRes, newStatus);
      setReservations((prev) => prev.map((reservation) => reservation.id === resId ? { ...reservation, status: newStatus } : reservation));
      if (newStatus === 'Checked In') setRooms((prev) => prev.map((room) => room.id === targetRes.roomId ? { ...room, status: 'Occupied', guest: targetRes.guestName } : room));
      if (newStatus === 'Cancelled') setRooms((prev) => prev.map((room) => room.id === targetRes.roomId ? { ...room, status: 'Available', guest: null } : room));
    } catch (error) { setApiError(error.message); }
  };

  const handleCreateBooking = async (event) => {
    event.preventDefault();
    setBookingError('');
    if (viewMode !== 'client' && (!bookingForm.guestName.trim() || !bookingForm.email.trim())) {
      setBookingError('Enter the guest name and email before confirming the reservation.');
      return;
    }

    const selectedRoom =
      rooms.find((room) => room.number === bookingForm.roomNumber) || rooms[0];

    let newReservation;
    setBookingSubmitting(true);
    try {
      newReservation = viewMode === 'client'
        ? await createMyReservation(bookingForm, rooms)
        : await createReservation(bookingForm, rooms, customers);
    } catch (error) {
      setBookingError(error.message || 'Could not create reservation.');
      setBookingSubmitting(false);
      return;
    }

    setReservations((prev) => [newReservation, ...prev]);

    if (bookingForm.status === 'Checked In') await updateRoomStatus(selectedRoom.id, 'Occupied');

    setBookingModalOpen(false);
    setBookingError('');
    setBookingSubmitting(false);
    setBookingForm({
      guestName: '',
      email: '',
      roomNumber: '101',
      checkIn: dateAfter(1),
      checkOut: dateAfter(4),
      guests: 2,
      status: 'Confirmed',
      notes: ''
    });

    if (viewMode === 'staff') {
      setActiveTab('reservations');
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f6f8] text-[#18364a] antialiased selection:bg-[#18364a] selection:text-[#f3f6f8]">
      {viewMode === 'home' && (
        <Home
          rooms={rooms}
          isAuthenticated={isAuthenticated}
          currentUser={currentUser}
          onNavigateLogin={() => setViewMode('login')}
          onNavigateAdmin={() => setViewMode(currentUser?.space === 'client' ? 'client' : 'staff')}
          onNavigateContact={() => { setContactReturnMode('home'); setViewMode('contact'); }}
        />
      )}

      {viewMode === 'contact' && (
        <ContactUs onBackHome={() => setViewMode(contactReturnMode)} />
      )}

      {viewMode === 'login' && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onBackHome={() => setViewMode('home')}
        />
      )}

      {viewMode === 'client' && (
        <ClientPortal user={currentUser} reservations={reservations} rooms={rooms} onBook={(roomNumber) => openBookingWithRoom(roomNumber)} onLogout={handleLogout} onContactReception={() => { setContactReturnMode('client'); setViewMode('contact'); }} />
      )}

      {viewMode === 'staff' && (
        <div className={`admin-layout staff-shell ${sidebarHidden ? 'sidebar-hidden' : ''}`} data-space={currentUser?.space}>
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            mobileOpen={mobileOpen}
            role={currentUser?.space}
            currentUser={currentUser}
            setMobileOpen={setMobileOpen}
            onOpenBooking={() => openBookingWithRoom()}
          />
          <div className="staff-main">
          <Header
            setMobileOpen={setMobileOpen}
            sidebarHidden={sidebarHidden}
            onToggleSidebar={toggleSidebar}
            onOpenBooking={() => openBookingWithRoom()}
            currentUser={currentUser}
            onBackHome={() => setViewMode('home')}
            onLogout={handleLogout}
          />
            <main className="admin-content">
              {apiError && <div role="alert" className="mb-4 rounded border border-[#d7a7a7] bg-[#fff5f5] px-4 py-3 text-sm text-[#7d3030]">{apiError}</div>}
              {activeTab === 'dashboard' && (
                <Dashboard
                  rooms={rooms}
                  reservations={reservations}
                  setActiveTab={setActiveTab}
                  onSelectRoomForBooking={openBookingWithRoom}
                  currentUser={currentUser}
                  role={currentUser?.space}
                />
              )}

              {activeTab === 'rooms' && (
                <Rooms
                  rooms={rooms}
                  updateRoomStatus={updateRoomStatus}
                  updateRoomPrice={updateRoomPrice}
                  onAddRoom={addRoom}
                  canManageRooms={currentUser?.space === 'admin'}
                  onSelectRoomForBooking={openBookingWithRoom}
                />
              )}

              {activeTab === 'reservations' && (
                <Reservations
                  reservations={reservations}
                  updateReservationStatus={updateReservationStatus}
                  onOpenBooking={() => openBookingWithRoom()}
                />
              )}

              {activeTab === 'customers' && (
                <Customers customers={customers} />
              )}
            </main>
          </div>
        </div>
      )}

      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18364a]/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between border-b border-[#d6dbdf] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#547b96]">
                  OUYY · RESERVATIONS
                </p>
                <h3 className="font-serif-display mt-1 text-3xl font-medium text-[#18364a]">
                  Book your stay
                </h3>
              </div>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="rounded-full p-1.5 text-[#69757a] hover:bg-[#e0e7ec] hover:text-[#18364a]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="mt-5 space-y-4">
              {viewMode !== 'client' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Guest Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Claire Beaumont"
                    value={bookingForm.guestName}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        guestName: event.target.value
                      })
                    }
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="claire@domain.com"
                    value={bookingForm.email}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        email: event.target.value
                      })
                    }
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  />
                </div>
              </div>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Select Residence
                  </label>
                  <select
                    value={bookingForm.roomNumber}
                    onChange={(event) => {
                      const nextRoom = rooms.find((room) => String(room.number) === event.target.value);
                      setBookingForm({
                        ...bookingForm,
                        roomNumber: event.target.value,
                        guests: Math.min(bookingForm.guests, nextRoom?.capacity || 1)
                      });
                    }}
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  >
                    {rooms.map((room) => (
                      <option key={room.id} value={room.number}>
                        #{room.number} {room.name} (€{room.price}/nt)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">Number of guests</label>
                  <select
                    value={bookingForm.guests}
                    onChange={(event) => setBookingForm({ ...bookingForm, guests: Number(event.target.value) })}
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  >
                    {Array.from({ length: Math.max(1, rooms.find((room) => String(room.number) === String(bookingForm.roomNumber))?.capacity || 1) }, (_, index) => index + 1).map((count) => (
                      <option key={count} value={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>
                    ))}
                  </select>
                </div>
              </div>

              {viewMode !== 'client' && <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Arrival Status
                  </label>
                  <select
                    value={bookingForm.status}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        status: event.target.value
                      })
                    }
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Checked In">Checked In (Immediate)</option>
                    <option value="Pending">Pending</option>
                  </select>
              </div>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Check-In Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.checkIn}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        checkIn: event.target.value
                      })
                    }
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Check-Out Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.checkOut}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        checkOut: event.target.value
                      })
                    }
                    className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                  Concierge Preferences (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Feather-free pillows, late arrival, garden view..."
                  value={bookingForm.notes}
                  onChange={(event) =>
                    setBookingForm({
                      ...bookingForm,
                      notes: event.target.value
                    })
                  }
                  className="w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-2 text-sm text-[#18364a] focus:border-[#18364a] focus:outline-none"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#d6dbdf] pt-4">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="rounded-[6px] border border-[#cad1d7] px-4 py-2.5 text-xs font-medium text-[#46545a] hover:text-[#18364a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="rounded-[6px] bg-[#18364a] px-6 py-2.5 text-xs font-medium text-[#f3f6f8] hover:bg-[#547b96]"
                >
                  {bookingSubmitting ? 'Creating reservation…' : 'Confirm Reservation'}
                </button>
              </div>
              {bookingError && <p role="alert" className="mt-3 rounded border border-[#d7a7a7] bg-[#fff5f5] px-3 py-2 text-xs text-[#7d3030]">{bookingError}</p>}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
