import api from './api';
import { INITIAL_ROOMS } from '../data';

const unwrap = (response) => response.data?.data ?? response.data;
const statusFromApi = (status = '') => ({ available: 'Available', occupied: 'Occupied', maintenance: 'Maintenance', out_of_service: 'Out of service', pending: 'Pending', confirmed: 'Confirmed', checked_in: 'Checked In', checked_out: 'Checked Out', cancelled: 'Cancelled' }[status] || status);
const statusToApi = (status = '') => ({ 'Available': 'available', 'Occupied': 'occupied', 'Maintenance': 'maintenance', 'Out of service': 'out_of_service', 'Pending': 'pending', 'Confirmed': 'confirmed', 'Checked In': 'checked_in', 'Checked Out': 'checked_out', 'Cancelled': 'cancelled' }[status] || status.toLowerCase());

export function mapRoom(room) {
  const type = room.room_type || room.roomType || {};
  const sample = INITIAL_ROOMS.find((item) => String(item.number) === String(room.room_number)) || INITIAL_ROOMS[0];
  return { ...sample, id: room.id, number: String(room.room_number), name: type.name || `Room ${room.room_number}`, category: type.name || 'Room', floor: Number(room.floor), price: Number(type.base_price || 0), capacity: Number(type.capacity || 1), description: room.description || type.description || '', status: statusFromApi(room.status), roomTypeId: type.id || room.room_type_id, guest: room.reservations?.[0]?.client?.full_name || null };
}

export async function fetchRooms() {
  const result = unwrap(await api.get('/api/v1/rooms'));
  return (Array.isArray(result) ? result : []).map(mapRoom);
}

export async function fetchReservations() {
  const result = unwrap(await api.get('/api/v1/reservation'));
  return (Array.isArray(result) ? result : []).map(mapReservation);
}

function mapReservation(item) {
  return {
    id: String(item.id), guestName: item.client?.full_name || `${item.client?.first_name || ''} ${item.client?.last_name || ''}`.trim() || 'Guest',
    email: item.client?.user?.email || '', roomNumber: String(item.room?.room_number || ''), roomName: item.room?.room_type?.name || 'Room',
    checkIn: String(item.check_in || '').slice(0, 10), checkOut: String(item.check_out || '').slice(0, 10), guests: Number(item.guests_count || 1),
    totalAmount: Number(item.total_amount || 0), status: statusFromApi(item.status), clientId: item.client_id, roomId: item.room_id,
  };
}

export async function fetchMyReservations() {
  const result = unwrap(await api.get('/api/me/reservations'));
  return (Array.isArray(result) ? result : []).map(mapReservation);
}

export async function createMyReservation(form, rooms) {
  const room = rooms.find((item) => String(item.number) === String(form.roomNumber));
  if (!room) throw new Error('Choose a room that exists in the database.');

  const response = await api.post('/api/me/reservations', {
    room_id: room.id,
    check_in: form.checkIn,
    check_out: form.checkOut,
    guests_count: Number(form.guests),
  });

  return mapReservation(response.data.reservation);
}

export async function fetchClients() {
  const result = unwrap(await api.get('/api/v1/clients'));
  return (Array.isArray(result) ? result : []).map((item) => ({ id: item.id, userId: item.user_id, name: item.full_name || `${item.first_name} ${item.last_name}`.trim(), email: item.user?.email || '', phone: item.phone || '', tier: 'Guest', totalStays: item.reservations?.length || 0, totalSpent: 0, lastVisit: '', preferences: item.address || '' }));
}

export async function fetchCurrentUser() {
  return unwrap(await api.get('/api/user'));
}

export async function saveRoomStatus(room, status) {
  await api.patch(`/api/v1/rooms/${room.id}`, { status: statusToApi(status) });
}

export async function saveRoomPrice(room, price) {
  if (!room.roomTypeId) throw new Error('This room has no room type in the database.');
  await api.patch(`/api/v1/room-type/${room.roomTypeId}`, { base_price: Number(price) });
}

export async function createRoom(details, rooms) {
  let type = rooms.find((room) => room.category === details.category && room.roomTypeId);
  if (!type) {
    const createdType = await api.post('/api/v1/room-type', { name: details.category, description: details.description || null, capacity: Number(details.capacity), base_price: Number(details.price) });
    const record = createdType.data.room_type;
    type = { roomTypeId: record.id };
  }
  const response = await api.post('/api/v1/rooms', { room_type_id: type.roomTypeId, room_number: String(details.number).trim(), floor: Number(details.floor), status: 'available', description: details.description || null });
  return mapRoom(response.data.room);
}

export async function saveReservationStatus(reservation, status) {
  await api.patch(`/api/v1/reservation/${reservation.id}`, { status: statusToApi(status) });
}

export async function createReservation(form, rooms, clients) {
  const client = clients.find((item) => item.email.toLowerCase() === form.email.toLowerCase());
  const room = rooms.find((item) => String(item.number) === String(form.roomNumber));
  if (!client) throw new Error('Add this guest to the guest registry before creating a reservation.');
  if (!room) throw new Error('Choose a room that exists in the database.');
  const nights = Math.max(1, Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000));
  const response = await api.post('/api/v1/reservation', { client_id: client.id, room_id: room.id, check_in: form.checkIn, check_out: form.checkOut, guests_count: Number(form.guests), nights, status: statusToApi(form.status) });
  const reservation = response.data.reservation;
  return { id: String(reservation.id), guestName: client.name, email: client.email, roomNumber: room.number, roomName: room.name, checkIn: form.checkIn, checkOut: form.checkOut, guests: Number(form.guests), totalAmount: Number(reservation.total_amount), status: statusFromApi(reservation.status), clientId: client.id, roomId: room.id };
}
