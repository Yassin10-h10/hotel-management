import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';

export default function Reservations({
  reservations,
  updateReservationStatus,
  onOpenBooking
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesStatus =
        statusFilter === 'All' || reservation.status === statusFilter;
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        reservation.guestName.toLowerCase().includes(query) ||
        reservation.id.toLowerCase().includes(query) ||
        reservation.roomName.toLowerCase().includes(query) ||
        reservation.roomNumber.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [reservations, statusFilter, searchTerm]);

  const badgeStyles = {
    Confirmed: 'bg-[#e0e7ec] text-[#18364a] border-[#cad1d7]',
    'Checked In': 'bg-[#18364a] text-[#f3f6f8] border-[#18364a]',
    Pending: 'bg-[#547b96]/12 text-[#547b96] border-[#547b96]/30',
    Cancelled: 'bg-stone-200/70 text-stone-600 border-stone-300'
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547b96]">
            GUEST LEDGER &amp; ARRIVALS
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-normal text-[#18364a] sm:text-5xl">
            Reservations
          </h1>
        </div>
        <button
          onClick={onOpenBooking}
          className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#18364a] px-5 py-3 text-sm font-medium text-[#f3f6f8] transition-colors hover:bg-[#547b96]"
        >
          <Plus className="h-4 w-4" />
          New Reservation
        </button>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Confirmed', 'Checked In', 'Pending', 'Cancelled'].map(
            (status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  statusFilter === status
                    ? 'bg-[#18364a] text-[#f3f6f8]'
                    : 'bg-[#e0e7ec] text-[#46545a] hover:text-[#18364a]'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69757a]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search guest or reference..."
            className="w-full rounded-lg border border-[#cad1d7] bg-[#f3f6f8] py-2 pl-9 pr-3 text-xs text-[#18364a] placeholder-[#69757a] focus:border-[#18364a] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#d6dbdf] bg-[#ffffff]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#d6dbdf] bg-[#e0e7ec]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#69757a]">
              <tr>
                <th className="px-6 py-4">Booking Ref</th>
                <th className="px-6 py-4">Guest</th>
                <th className="px-6 py-4">Suite</th>
                <th className="px-6 py-4">Dates</th>
                <th className="px-6 py-4">Tariff</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6dbdf]/70">
              {filteredReservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="transition-colors hover:bg-[#e0e7ec]/40"
                >
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-[#69757a]">
                    {reservation.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-[#18364a]">
                      {reservation.guestName}
                    </p>
                    <p className="text-xs text-[#69757a]">
                      {reservation.email}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <p className="font-medium text-[#18364a]">
                      {reservation.roomName}
                    </p>
                    <p className="text-xs text-[#69757a]">
                      Suite #{reservation.roomNumber}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-xs text-[#46545a]">
                    <p>
                      In:{' '}
                      <span className="font-medium text-[#18364a]">
                        {reservation.checkIn}
                      </span>
                    </p>
                    <p>
                      Out:{' '}
                      <span className="font-medium text-[#18364a]">
                        {reservation.checkOut}
                      </span>
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-serif-display text-lg font-semibold text-[#18364a]">
                    €{reservation.totalAmount.toLocaleString()}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        badgeStyles[reservation.status]
                      }`}
                    >
                      {reservation.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <select
                      value={reservation.status}
                      onChange={(event) =>
                        updateReservationStatus(
                          reservation.id,
                          event.target.value
                        )
                      }
                      className="rounded border border-[#cad1d7] bg-[#f3f6f8] px-2.5 py-1.5 text-xs font-medium text-[#18364a] focus:border-[#18364a] focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Checked In">Checked In</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}

              {filteredReservations.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-sm text-[#69757a]"
                  >
                    No reservations match your current selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}