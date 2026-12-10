import React, { useMemo, useState } from 'react';
import { Search, Mail, Phone, Award } from 'lucide-react';

export default function Customers({ customers }) {
  const [tierFilter, setTierFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesTier =
        tierFilter === 'All' || customer.tier === tierFilter;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.preferences.toLowerCase().includes(query);

      return matchesTier && matchesSearch;
    });
  }, [customers, tierFilter, searchQuery]);

  const tierStyles = {
    "Founder's Circle": 'bg-[#18364a] text-[#f3f6f8] border-[#18364a]',
    'Atelier Member': 'bg-[#547b96]/12 text-[#547b96] border-[#547b96]/30',
    'Returning Guest': 'bg-[#e0e7ec] text-[#18364a] border-[#cad1d7]'
  };

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547b96]">
          HOSPITALITY NOTES &amp; PATRONS
        </p>
        <h1 className="font-serif-display mt-2 text-4xl font-normal text-[#18364a] sm:text-5xl">
          Guest Registry
        </h1>
        <p className="mt-3 text-sm text-[#46545a] sm:text-base">
          Personal preferences, past stays, and bespoke touches recorded by our
          concierge team for returning patrons.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            'All',
            "Founder's Circle",
            'Atelier Member',
            'Returning Guest'
          ].map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                tierFilter === tier
                  ? 'bg-[#18364a] text-[#f3f6f8]'
                  : 'bg-[#e0e7ec] text-[#46545a] hover:text-[#18364a]'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69757a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search guests or notes..."
            className="w-full rounded-lg border border-[#cad1d7] bg-[#f3f6f8] py-2 pl-9 pr-3 text-xs text-[#18364a] placeholder-[#69757a] focus:border-[#18364a] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#d6dbdf] bg-[#ffffff]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#d6dbdf] bg-[#e0e7ec]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#69757a]">
              <tr>
                <th className="px-6 py-4">Patron</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Membership</th>
                <th className="px-6 py-4">Stays</th>
                <th className="px-6 py-4">
                  Concierge Notes &amp; Preferences
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6dbdf]/70">
              {filteredCustomers.map((guest) => (
                <tr
                  key={guest.id}
                  className="transition-colors hover:bg-[#e0e7ec]/40"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="font-serif-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#cad1d7] bg-[#e0e7ec] text-base font-semibold text-[#18364a]">
                        {guest.name
                          .split(' ')
                          .map((namePart) => namePart[0])
                          .join('')}
                      </div>
                      <div>
                        <p className="font-medium text-[#18364a]">
                          {guest.name}
                        </p>
                        <p className="text-xs text-[#69757a]">
                          Last stay: {guest.lastVisit}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="space-y-1 px-6 py-4 text-xs">
                    <div className="flex items-center gap-1.5 text-[#18364a]">
                      <Mail className="h-3.5 w-3.5 text-[#69757a]" />
                      <span>{guest.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#69757a]">
                      <Phone className="h-3.5 w-3.5 text-[#69757a]" />
                      <span>{guest.phone}</span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${tierStyles[guest.tier]}`}
                    >
                      <Award className="h-3.5 w-3.5" />
                      {guest.tier}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-xs">
                    <span className="font-semibold text-[#18364a]">
                      {guest.totalStays} stays
                    </span>
                    <span className="block text-[#69757a]">
                      €{guest.totalSpent.toLocaleString()}
                    </span>
                  </td>

                  <td className="max-w-sm px-6 py-4 text-xs leading-relaxed text-[#46545a]">
                    “{guest.preferences}”
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-[#69757a]"
                  >
                    No guest profiles found matching your search.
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