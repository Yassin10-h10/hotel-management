import React, { useState } from 'react';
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

export default function App() {
  const [viewMode, setViewMode] = useState('home');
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

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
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

  const persistRooms = (update) => setRooms((current) => {
    const next = typeof update === 'function' ? update(current) : update;
    try { localStorage.setItem('maison-rooms', JSON.stringify(next)); } catch { /* Room edits remain available for this session. */ }
    return next;
  });

  const openBookingWithRoom = (roomNumber = '101') => {
    setBookingForm((prev) => ({
      ...prev,
      roomNumber:
        roomNumber ||
        rooms.find((room) => room.status === 'Available')?.number ||
        '101'
    }));
    setBookingModalOpen(true);
  };

  const handleLoginSuccess = (userObj) => {
    setCurrentUser(userObj);
    setIsAuthenticated(true);
    setViewMode(userObj.space === 'client' ? 'client' : 'staff');
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setViewMode('home');
  };

  const toggleSidebar = () => setSidebarHidden((hidden) => {
    const next = !hidden;
    try { localStorage.setItem('ouyy-sidebar-hidden', String(next)); } catch { /* Keep the preference for this session. */ }
    return next;
  });

  const updateRoomStatus = (roomId, newStatus) => {
    persistRooms((prev) =>
      prev.map((room) =>
        room.id === roomId
          ? {
              ...room,
              status: newStatus,
              guest: newStatus === 'Available' ? null : room.guest
            }
          : room
      )
    );
  };

  const updateRoomPrice = (roomId, price) => {
    const nextPrice = Number(price);
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) return false;
    persistRooms((prev) => prev.map((room) => room.id === roomId ? { ...room, price: nextPrice } : room));
    return true;
  };

  const addRoom = (details) => {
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
    persistRooms((prev) => [...prev, newRoom]);
    return true;
  };

  const updateReservationStatus = (resId, newStatus) => {
    const targetRes = reservations.find((reservation) => reservation.id === resId);

    setReservations((prev) =>
      prev.map((reservation) =>
        reservation.id === resId
          ? { ...reservation, status: newStatus }
          : reservation
      )
    );

    if (targetRes) {
      if (newStatus === 'Checked In') {
        persistRooms((prev) =>
          prev.map((room) =>
            room.number === targetRes.roomNumber
              ? {
                  ...room,
                  status: 'Occupied',
                  guest: targetRes.guestName
                }
              : room
          )
        );
      } else if (newStatus === 'Cancelled') {
        persistRooms((prev) =>
          prev.map((room) =>
            room.number === targetRes.roomNumber &&
            room.guest === targetRes.guestName
              ? { ...room, status: 'Available', guest: null }
              : room
          )
        );
      }
    }
  };

  const handleCreateBooking = (event) => {
    event.preventDefault();
    if (!bookingForm.guestName.trim() || !bookingForm.email.trim()) return;

    const selectedRoom =
      rooms.find((room) => room.number === bookingForm.roomNumber) || rooms[0];

    const nights = Math.max(
      1,
      Math.round(
        (new Date(bookingForm.checkOut) - new Date(bookingForm.checkIn)) /
          (1000 * 60 * 60 * 24)
      )
    );

    const newReservation = {
      id: `OY-${Math.floor(4100 + Math.random() * 899)}`,
      guestName: bookingForm.guestName,
      email: bookingForm.email,
      roomNumber: selectedRoom.number,
      roomName: selectedRoom.name,
      checkIn: bookingForm.checkIn,
      checkOut: bookingForm.checkOut,
      guests: Number(bookingForm.guests),
      totalAmount: selectedRoom.price * nights,
      status: bookingForm.status
    };

    setReservations((prev) => [newReservation, ...prev]);

    if (bookingForm.status === 'Checked In') {
      persistRooms((prev) =>
        prev.map((room) =>
          room.number === selectedRoom.number
            ? {
                ...room,
                status: 'Occupied',
                guest: bookingForm.guestName
              }
            : room
        )
      );
    }

    setCustomers((prev) => {
      const alreadyExists = prev.some(
        (customer) =>
          customer.email.toLowerCase() === bookingForm.email.toLowerCase()
      );

      if (alreadyExists) return prev;

      return [
        {
          id: `GST-0${prev.length + 1}`,
          name: bookingForm.guestName,
          email: bookingForm.email,
          phone: '+33 1 45 20 88 14',
          tier: 'Returning Guest',
          totalStays: 1,
          totalSpent: newReservation.totalAmount,
          lastVisit: 'Nov 2026',
          preferences:
            bookingForm.notes.trim() || 'Welcome herbal infusion on arrival'
        },
        ...prev
      ];
    });

    setBookingModalOpen(false);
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#18364a]">
                    Select Residence
                  </label>
                  <select
                    value={bookingForm.roomNumber}
                    onChange={(event) =>
                      setBookingForm({
                        ...bookingForm,
                        roomNumber: event.target.value
                      })
                    }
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
                </div>
              </div>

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
                  className="rounded-[6px] bg-[#18364a] px-6 py-2.5 text-xs font-medium text-[#f3f6f8] hover:bg-[#547b96]"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
