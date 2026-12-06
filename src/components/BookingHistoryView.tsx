import { useMemo, useState } from 'react';
import { Search, Ticket, XCircle } from 'lucide-react';
import { AppView, ConfirmedBooking } from '../types/cinema';
import { CustomerFooter } from './CustomerFooter';
import { TopNavBar } from './TopNavBar';

interface BookingHistoryViewProps {
  bookings: ConfirmedBooking[];
  onNavigate: (view: AppView) => void;
  onNavigateMoviesSection: (section: 'home' | 'movies') => void;
  onQuickBookDefault: () => void;
  onInspectTicket: (booking: ConfirmedBooking) => void;
  onCancelBooking: (bookingId: string) => void;
  onOpenAdminPortal: () => void;
}

export function BookingHistoryView({
  bookings,
  onNavigate,
  onNavigateMoviesSection,
  onQuickBookDefault,
  onInspectTicket,
  onCancelBooking,
  onOpenAdminPortal,
}: BookingHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Confirmed' | 'Cancelled'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.bookingId.toLowerCase().includes(q) ||
        b.show.movieTitle.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.show.theatreName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, query, statusFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <TopNavBar
        activeView="booking-history"
        onNavigate={onNavigate}
        onNavigateMoviesSection={onNavigateMoviesSection}
        onQuickBook={onQuickBookDefault}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
              My Bookings
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">
              View your confirmed e-tickets, open QR passes, or cancel seats for upcoming shows
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, movie, customer..."
                aria-label="Search booking history"
                className="w-full sm:w-60 min-h-[40px] pl-9 pr-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-teal-seat"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline-variant">
              {(['All', 'Confirmed', 'Cancelled'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 min-h-[34px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl bg-surface-container border border-outline-variant p-10 flex flex-col items-center text-center gap-4">
            <Ticket className="w-10 h-10 text-teal-seat" aria-hidden="true" />
            <div>
              <h2 className="font-headline text-lg font-semibold text-on-surface">
                No matching bookings found
              </h2>
              <p className="font-body text-sm text-on-surface-variant mt-1">
                Book seats from Showtimes or adjust your filter to view past reservations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('showtimes')}
              className="px-5 py-2.5 min-h-[44px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer"
            >
              Browse Showtimes
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((booking) => {
              const isCancelled = booking.status === 'Cancelled';
              return (
                <article
                  key={booking.bookingId}
                  className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-mono font-semibold text-teal-seat">
                        {booking.bookingId}
                      </span>
                      <span aria-hidden="true" className="text-outline">
                        ·
                      </span>
                      <span
                        className={`font-label font-semibold ${
                          isCancelled ? 'text-error' : 'text-tertiary'
                        }`}
                      >
                        {booking.status}
                      </span>
                      <span aria-hidden="true" className="text-outline">
                        ·
                      </span>
                      <span className="font-body text-on-surface-variant">
                        {booking.show.format}
                      </span>
                    </div>

                    <h2 className="font-headline text-lg font-semibold text-on-surface truncate">
                      {booking.show.movieTitle}
                    </h2>
                    <p className="font-body text-xs text-on-surface-variant">
                      {booking.show.theatreName} · {booking.show.date} · {booking.show.time} ·{' '}
                      {booking.show.screen}
                    </p>
                    <p className="font-body text-xs text-on-surface mt-1">
                      Customer: {booking.customerName} ({booking.customerEmail})
                    </p>
                    <p className="font-mono text-xs text-on-surface-variant">
                      Seats: {booking.seats.map((s) => s.id).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="font-mono text-lg font-semibold text-coral-bright tabular-nums mr-2">
                      ₹{booking.total}
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectTicket(booking)}
                      className="px-4 py-2 min-h-[40px] rounded bg-surface-container-high border border-outline-variant hover:border-teal-seat text-on-surface font-label text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
                    >
                      View E-Ticket
                    </button>
                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.bookingId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded bg-surface-container-low border border-outline-variant hover:border-error text-on-surface-variant hover:text-error font-label text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <CustomerFooter onOpenAdminPortal={onOpenAdminPortal} />
    </div>
  );
}
