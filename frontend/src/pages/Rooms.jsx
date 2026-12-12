import { useMemo, useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';

export default function Rooms({
  rooms,
  updateRoomStatus,
  updateRoomPrice,
  onAddRoom,
  canManageRooms = false,
  onSelectRoomForBooking
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [priceRoom, setPriceRoom] = useState(null);
  const [priceInput, setPriceInput] = useState('');
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [roomForm, setRoomForm] = useState({ number: '', name: '', category: 'Atelier Room', floor: '1', price: '', capacity: '2', bedType: 'King Bed', size: '', description: '' });

  const categories = [
    'All',
    'Signature Suite',
    'Garden Deluxe',
    'Atelier Room'
  ];

  const filteredRooms = useMemo(() => {
    if (categoryFilter === 'All') return rooms;
    return rooms.filter((room) => room.category === categoryFilter);
  }, [rooms, categoryFilter]);

  const savePrice = async (event) => {
    event.preventDefault();
    if (!await updateRoomPrice(priceRoom.id, priceInput)) {
      setFormError('Enter a nightly rate greater than zero.');
      return;
    }
    setPriceRoom(null);
    setFormError('');
  };

  const saveRoom = async (event) => {
    event.preventDefault();
    if (rooms.some((room) => String(room.number) === String(roomForm.number).trim())) {
      setFormError('That room number is already in use.');
      return;
    }
    if (!await onAddRoom(roomForm)) {
      setFormError('Check the room number, floor, capacity and nightly rate.');
      return;
    }
    setRoomForm({ number: '', name: '', category: 'Atelier Room', floor: '1', price: '', capacity: '2', bedType: 'King Bed', size: '', description: '' });
    setAddRoomOpen(false);
    setFormError('');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547b96]">ROOM INVENTORY</p>
          <h1 className="font-serif-display mt-3 text-5xl font-normal leading-[1.08] tracking-tight text-[#18364a] sm:text-6xl">Rooms &amp; suites</h1>
          <p className="mt-5 text-base leading-relaxed text-[#46545a]">Manage room details, nightly rates and housekeeping status from one place.</p>
        </div>
        {canManageRooms && <button onClick={() => { setFormError(''); setAddRoomOpen(true); }} className="inline-flex min-h-11 items-center gap-2 rounded-[5px] bg-[#18364a] px-4 text-sm font-semibold text-white transition hover:bg-[#547b96]"><Plus size={16}/> Add room</button>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#d6dbdf] py-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-all ${
                categoryFilter === category
                  ? 'bg-[#18364a] text-[#f3f6f8]'
                  : 'border border-[#d6dbdf] bg-[#ffffff] text-[#46545a] hover:border-[#18364a] hover:text-[#18364a]'
              }`}
            >
              {category === 'All' ? 'All Residences' : category}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#69757a]">
          Showing {filteredRooms.length} of {rooms.length} residences
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#d6dbdf] bg-[#ffffff] transition-all duration-300 hover:border-[#9cb2c3]"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e0e7ec]">
                <img
                  src={room.image}
                  alt={room.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                  <span className="rounded-full bg-[#18364a]/80 px-3 py-1 text-[11px] font-medium text-[#f3f6f8] backdrop-blur-xs">
                    Floor {room.floor} · #{room.number}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-xs ${
                      room.status === 'Available'
                        ? 'bg-[#f3f6f8]/95 text-[#18364a]'
                        : room.status === 'Occupied'
                          ? 'bg-[#18364a] text-[#f3f6f8]'
                          : 'bg-[#547b96] text-[#f3f6f8]'
                    }`}
                  >
                    {room.status}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#547b96]">
                  {room.category}
                </p>
                <h3 className="font-serif-display mt-1 text-2xl font-medium text-[#18364a]">
                  {room.name}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#69757a]">
                  <span>{room.size}</span>
                  <span>•</span>
                  <span>{room.bedType}</span>
                  <span>•</span>
                  <span>Up to {room.capacity} guests</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#46545a]">
                  {room.description}
                </p>

                {room.guest && (
                  <div className="mt-4 rounded-md border border-[#d6dbdf] bg-[#e0e7ec]/70 px-3.5 py-2 text-xs text-[#18364a]">
                    <span className="text-[#69757a]">In residence: </span>
                    <span className="font-semibold">{room.guest}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#d6dbdf] bg-[#e0e7ec]/50 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-serif-display text-2xl font-semibold text-[#18364a]">
                    €{room.price}
                  </span>
                  <span className="text-xs text-[#69757a]"> / night</span>
                  {canManageRooms && <button onClick={() => { setPriceRoom(room); setPriceInput(String(room.price)); setFormError(''); }} className="inline-flex items-center gap-1 border-0 bg-transparent text-[10px] font-semibold text-[#3e607a] hover:text-[#18364a]"><Pencil size={12}/> Edit rate</button>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedRoom(room)}
                    className="rounded-[5px] border border-[#cad1d7] bg-[#ffffff] px-3 py-1.5 text-xs font-medium text-[#18364a] hover:border-[#18364a]"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => onSelectRoomForBooking(room.number)}
                    className="rounded-[5px] bg-[#18364a] px-3.5 py-1.5 text-xs font-medium text-[#f3f6f8] hover:bg-[#547b96]"
                  >
                    Book
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#d6dbdf]/70 pt-2">
                <span className="text-[11px] font-medium text-[#69757a]">
                  House Status:
                </span>
                <select
                  value={room.status}
                  onChange={(event) =>
                    updateRoomStatus(room.id, event.target.value)
                  }
                  className="rounded border border-[#cad1d7] bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#18364a] focus:border-[#18364a] focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18364a]/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl overflow-hidden rounded-xl border border-[#d6dbdf] bg-[#ffffff] shadow-2xl">
            <div className="relative h-60 w-full">
              <img
                src={selectedRoom.image}
                alt={selectedRoom.name}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => setSelectedRoom(null)}
                className="absolute right-4 top-4 rounded-full bg-[#f3f6f8]/90 p-2 text-[#18364a] hover:bg-[#f3f6f8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#547b96]">
                {selectedRoom.category} · Suite #{selectedRoom.number}
              </p>
              <h3 className="font-serif-display mt-1 text-3xl font-medium text-[#18364a]">
                {selectedRoom.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#46545a]">
                {selectedRoom.description}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 border-y border-[#d6dbdf] py-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="block text-[#69757a]">Dimensions</span>
                  <span className="mt-0.5 block font-semibold text-[#18364a]">
                    {selectedRoom.size}
                  </span>
                </div>
                <div>
                  <span className="block text-[#69757a]">Bedding</span>
                  <span className="mt-0.5 block font-semibold text-[#18364a]">
                    {selectedRoom.bedType}
                  </span>
                </div>
                <div>
                  <span className="block text-[#69757a]">Nightly Tariff</span>
                  <span className="mt-0.5 block font-semibold text-[#18364a]">
                    €{selectedRoom.price}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#69757a]">
                  Included Amenities
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedRoom.amenities.map((item, index) => (
                    <span
                      key={index}
                      className="rounded-full border border-[#d6dbdf] bg-[#e0e7ec] px-3 py-1 text-xs text-[#18364a]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedRoom(null)}
                  className="rounded-[6px] border border-[#cad1d7] px-4 py-2 text-xs font-medium text-[#46545a] hover:text-[#18364a]"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const roomNumber = selectedRoom.number;
                    setSelectedRoom(null);
                    onSelectRoomForBooking(roomNumber);
                  }}
                  className="rounded-[6px] bg-[#18364a] px-5 py-2 text-xs font-medium text-[#f3f6f8] hover:bg-[#547b96]"
                >
                  Book this suite
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {priceRoom && canManageRooms && <div className="fixed inset-0 z-[60] grid place-items-center bg-[#18364a]/45 p-4 backdrop-blur-sm"><form onSubmit={savePrice} className="w-full max-w-sm rounded-lg border border-[#d6dbdf] bg-white p-5 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#547b96]">ROOM {priceRoom.number}</p><h2 className="mt-1 text-lg font-semibold text-[#18364a]">Update nightly rate</h2><p className="mt-1 text-xs text-[#69757a]">{priceRoom.name}</p></div><button type="button" onClick={() => setPriceRoom(null)} aria-label="Close" className="rounded p-1 text-[#69757a] hover:bg-[#edf1f3]"><X size={17}/></button></div><label className="mt-5 block text-xs font-semibold text-[#46545a]">Price per night (€)<input autoFocus type="number" min="1" step="1" required value={priceInput} onChange={(event) => setPriceInput(event.target.value)} className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm text-[#18364a] outline-none focus:border-[#547b96]"/></label>{formError && <p className="mt-2 text-xs text-[#8a5260]">{formError}</p>}<div className="mt-5 flex justify-end gap-2 border-t border-[#e0e7ec] pt-4"><button type="button" onClick={() => setPriceRoom(null)} className="rounded border border-[#cad1d7] px-3 py-2 text-xs text-[#46545a]">Cancel</button><button type="submit" className="rounded bg-[#18364a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#547b96]">Save rate</button></div></form></div>}

      {addRoomOpen && canManageRooms && <div className="fixed inset-0 z-[60] grid place-items-center bg-[#18364a]/45 p-4 backdrop-blur-sm"><form onSubmit={saveRoom} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#d6dbdf] bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between gap-4 border-b border-[#e0e7ec] pb-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#547b96]">ROOM INVENTORY</p><h2 className="mt-1 text-xl font-semibold text-[#18364a]">Add a room</h2><p className="mt-1 text-xs text-[#69757a]">The new room will be added as available.</p></div><button type="button" onClick={() => setAddRoomOpen(false)} aria-label="Close" className="rounded p-1 text-[#69757a] hover:bg-[#edf1f3]"><X size={17}/></button></div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#46545a]">Room number<input required type="text" value={roomForm.number} onChange={(event) => setRoomForm({ ...roomForm, number: event.target.value })} placeholder="e.g. 104" className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a] outline-none focus:border-[#547b96]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Room name<input required type="text" value={roomForm.name} onChange={(event) => setRoomForm({ ...roomForm, name: event.target.value })} placeholder="e.g. Cedar Courtyard Room" className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a] outline-none focus:border-[#547b96]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Category<select value={roomForm.category} onChange={(event) => setRoomForm({ ...roomForm, category: event.target.value })} className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] bg-white px-3 text-sm font-normal text-[#18364a]"><option>Atelier Room</option><option>Garden Deluxe</option><option>Signature Suite</option></select></label>
          <label className="text-xs font-semibold text-[#46545a]">Floor<input required type="number" min="0" step="1" value={roomForm.floor} onChange={(event) => setRoomForm({ ...roomForm, floor: event.target.value })} className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Nightly rate (€)<input required type="number" min="1" step="1" value={roomForm.price} onChange={(event) => setRoomForm({ ...roomForm, price: event.target.value })} placeholder="340" className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Guest capacity<input required type="number" min="1" step="1" value={roomForm.capacity} onChange={(event) => setRoomForm({ ...roomForm, capacity: event.target.value })} className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Bed type<input type="text" value={roomForm.bedType} onChange={(event) => setRoomForm({ ...roomForm, bedType: event.target.value })} className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a]"/></label>
          <label className="text-xs font-semibold text-[#46545a]">Room size<input type="text" value={roomForm.size} onChange={(event) => setRoomForm({ ...roomForm, size: event.target.value })} placeholder="e.g. 38 m²" className="mt-1.5 block h-10 w-full rounded border border-[#cad1d7] px-3 text-sm font-normal text-[#18364a]"/></label>
          <label className="text-xs font-semibold text-[#46545a] sm:col-span-2">Description<textarea rows="2" value={roomForm.description} onChange={(event) => setRoomForm({ ...roomForm, description: event.target.value })} className="mt-1.5 block w-full rounded border border-[#cad1d7] px-3 py-2 text-sm font-normal text-[#18364a]"/></label>
        </div>
        {formError && <p className="mt-3 text-xs text-[#8a5260]">{formError}</p>}
        <div className="mt-5 flex justify-end gap-2 border-t border-[#e0e7ec] pt-4"><button type="button" onClick={() => { setAddRoomOpen(false); setFormError(''); }} className="rounded border border-[#cad1d7] px-3 py-2 text-xs text-[#46545a]">Cancel</button><button type="submit" className="inline-flex items-center gap-1.5 rounded bg-[#18364a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#547b96]"><Plus size={14}/> Add room</button></div>
      </form></div>}
    </div>
  );
}
