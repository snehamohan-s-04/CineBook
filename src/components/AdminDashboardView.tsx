import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  LogOut,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  MOVIES,
  SHOW_DATES,
  THEATRES,
} from '../data/cinemaData';
import { fetchSeatLayout } from '../services/bookingService';
import {
  AuthSession,
  ConfirmedBooking,
  JavaSeatMatrixDto,
  ShowContext,
} from '../types/cinema';

interface AdminDashboardViewProps {
  session: AuthSession;
  bookings: ConfirmedBooking[];
  activeShow: ShowContext;
  onBackToCustomer: () => void;
  onSignOut: () => void;
  onInspectTicket: (booking: ConfirmedBooking) => void;
  onCancelBooking: (bookingId: string) => void;
  onResetDemoData: () => void;
}

export function AdminDashboardView({
  session,
  bookings,
  activeShow,
  onBackToCustomer,
  onSignOut,
  onInspectTicket,
  onCancelBooking,
  onResetDemoData,
}: AdminDashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Confirmed' | 'Cancelled'>('All');
  const [inspectedShow, setInspectedShow] = useState<ShowContext>(activeShow);
  const [javaSeatMatrix, setJavaSeatMatrix] = useState<JavaSeatMatrixDto | null>(null);
  const [seatMatrixError, setSeatMatrixError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setJavaSeatMatrix(null);
    setSeatMatrixError(null);
    fetchSeatLayout(inspectedShow)
      .then((layout) => {
        if (active) setJavaSeatMatrix(layout);
      })
      .catch((error: unknown) => {
        if (active) {
          setSeatMatrixError(
            error instanceof Error ? error.message : 'Could not load the Java seat layout.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [inspectedShow, bookings]);

  const confirmedList = useMemo(
    () => bookings.filter((b) => b.status === 'Confirmed'),
    [bookings],
  );

  const totalBookings = bookings.length;

  const totalTickets = useMemo(
    () => confirmedList.reduce((sum, b) => sum + b.seats.length, 0),
    [confirmedList],
  );

  const totalRevenue = useMemo(
    () => confirmedList.reduce((sum, b) => sum + b.total, 0),
    [confirmedList],
  );

  const seatStats = useMemo(() => {
    const totalSeats = javaSeatMatrix ? javaSeatMatrix.rows * javaSeatMatrix.cols : 0;
    const occupiedSeats = (javaSeatMatrix?.grid ?? [])
      .flat()
      .filter((status) => status === 'B').length;
    const availableSeats = Math.max(0, totalSeats - occupiedSeats);
    const occupancyPct = totalSeats > 0 ? Math.round((occupiedSeats / totalSeats) * 100) : 0;
    return { totalSeats, occupiedSeats, availableSeats, occupancyPct };
  }, [javaSeatMatrix]);

  const allShowOptions = useMemo(() => {
    const options: ShowContext[] = [];
    THEATRES.forEach((theatre) => {
      MOVIES.forEach((movie) => {
        const slots = theatre.showsByMovie[movie.id] ?? [];
        slots.forEach((slot) => {
          options.push({
            movieId: movie.id,
            movieTitle: movie.title,
            theatreId: theatre.id,
            theatreName: theatre.name,
            date: SHOW_DATES[0],
            time: slot.time,
            format: slot.format,
            screen: slot.screen,
          });
        });
      });
    });
    return options;
  }, []);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.bookingId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.show.movieTitle.toLowerCase().includes(q) ||
        b.show.theatreName.toLowerCase().includes(q) ||
        b.seats.some((s) => s.id.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [bookings, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    const header = [
      'BookingID',
      'Status',
      'CustomerName',
      'CustomerEmail',
      'Movie',
      'Theatre',
      'Date',
      'Time',
      'Seats',
      'PaymentMethod',
      'TotalINR',
    ];
    const rows = filteredBookings.map((b) => [
      b.bookingId,
      b.status,
      `"${b.customerName.replace(/"/g, '""')}"`,
      b.customerEmail,
      `"${b.show.movieTitle.replace(/"/g, '""')}"`,
      `"${b.show.theatreName.replace(/"/g, '""')}"`,
      `"${b.show.date}"`,
      b.show.time,
      `"${b.seats.map((s) => s.id).join(' ')}"`,
      b.paymentMethod,
      String(b.total),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cinebook_admin_ledger.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Separate Admin Header */}
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-xl font-bold text-on-surface whitespace-nowrap shrink-0">
              CineBook
            </span>
            <span className="hidden sm:inline-block text-xs font-label font-semibold text-teal-seat whitespace-nowrap shrink-0">
              Admin Dashboard · {session.email}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToCustomer}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customer Store</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">
        {/* Dashboard Heading & Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
              Admin Dashboard & Reservation Ledger
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">
              Box-office totals, live auditorium seat occupancy, and complete transaction history
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant hover:border-teal-seat text-on-surface font-label text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-teal-seat" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant hover:border-coral-bright text-on-surface font-label text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-coral-bright" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* 5 Admin Summary KPI Cards */}
        <section
          aria-label="Admin Summary Metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
        >
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5">
            <p className="font-label text-xs text-on-surface-variant">Total Bookings</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums mt-2">
              {totalBookings}
            </p>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              {confirmedList.length} confirmed · {totalBookings - confirmedList.length} cancelled
            </p>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant p-5">
            <p className="font-label text-xs text-on-surface-variant">Total Tickets</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums mt-2">
              {totalTickets}
            </p>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              Active sold seats
            </p>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant p-5">
            <p className="font-label text-xs text-on-surface-variant">Available Seats</p>
            <p className="font-headline text-3xl font-bold text-teal-seat tabular-nums mt-2">
              {javaSeatMatrix ? seatStats.availableSeats : '—'}
            </p>
            <p className="font-body text-xs text-on-surface-variant mt-1 truncate">
              {javaSeatMatrix
                ? `Of ${seatStats.totalSeats} in ${inspectedShow.time}`
                : 'Loading live seat layout'}
            </p>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant p-5">
            <p className="font-label text-xs text-on-surface-variant">Occupied Seats</p>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums mt-2">
              {javaSeatMatrix ? seatStats.occupiedSeats : '—'}
            </p>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              {javaSeatMatrix ? `${seatStats.occupancyPct}% auditorium occupancy` : 'Loading live seat layout'}
            </p>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant p-5">
            <p className="font-label text-xs text-on-surface-variant">Total Revenue</p>
            <p className="font-headline text-3xl font-bold text-coral-bright tabular-nums mt-2">
              ₹{totalRevenue}
            </p>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              Confirmed receipts
            </p>
          </div>
        </section>

        {/* Auditorium Seat Matrix Inspector */}
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-lg font-semibold text-on-surface">
                Showtime Seat Matrix ({inspectedShow.movieTitle})
              </h2>
              <p className="font-body text-xs text-on-surface-variant mt-0.5">
                {inspectedShow.theatreName} · {inspectedShow.date} · {inspectedShow.time}
                {javaSeatMatrix &&
                  ` (${javaSeatMatrix.rows}×${javaSeatMatrix.cols} grid: A = Available, B = Occupied)`}
              </p>
              {seatMatrixError && (
                <p role="alert" className="font-body text-xs text-error mt-1">
                  Seat layout unavailable: {seatMatrixError}
                </p>
              )}
              {!javaSeatMatrix && !seatMatrixError && (
                <p className="font-body text-xs text-on-surface-variant mt-1">
                  Loading live seat layout...
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="inspect-show" className="font-label text-xs text-on-surface-variant whitespace-nowrap">
                Inspect Show:
              </label>
              <select
                id="inspect-show"
                value={`${inspectedShow.movieId}|${inspectedShow.theatreId}|${inspectedShow.time}`}
                onChange={(e) => {
                  const [mId, tId, time] = e.target.value.split('|');
                  const match = allShowOptions.find(
                    (o) => o.movieId === mId && o.theatreId === tId && o.time === time,
                  );
                  if (match) setInspectedShow(match);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant text-xs text-on-surface focus:border-teal-seat"
              >
                {allShowOptions.map((opt) => (
                  <option
                    key={`${opt.movieId}-${opt.theatreId}-${opt.time}`}
                    value={`${opt.movieId}|${opt.theatreId}|${opt.time}`}
                  >
                    {opt.movieTitle} · {opt.theatreName} · {opt.time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-flex flex-col gap-1.5 font-mono text-xs bg-surface-container-low border border-outline-variant rounded-lg p-4">
              {(javaSeatMatrix?.grid ?? []).map((rowChars, rIdx) => {
                const rowLabel = String.fromCharCode(65 + rIdx);
                return (
                  <div key={rowLabel} className="flex items-center gap-2">
                    <span className="w-6 text-on-surface-variant font-semibold">{rowLabel}</span>
                    {rowChars.map((ch, cIdx) => (
                      <span
                        key={`${rowLabel}-${cIdx + 1}`}
                        className={`w-7 h-7 rounded-[4px] flex items-center justify-center font-semibold border ${
                          ch === 'B'
                            ? 'bg-seat-booked border-outline text-on-seat-booked'
                            : 'bg-secondary/25 border-teal-seat/60 text-teal-seat'
                        }`}
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Complete Reservation Ledger */}
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-headline text-lg font-semibold text-on-surface">
              Complete Reservation Ledger
            </h2>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, customer, seat..."
                  aria-label="Filter reservation ledger"
                  className="w-full sm:w-60 min-h-[38px] pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-teal-seat"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant">
                {(['All', 'Confirmed', 'Cancelled'] as const).map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 min-h-[32px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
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

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-outline-variant text-xs font-label font-semibold text-on-surface-variant uppercase tracking-wider">
                  <th className="py-3 pr-4">Booking ID</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Movie & Showtime</th>
                  <th className="py-3 pr-4">Seats</th>
                  <th className="py-3 pr-4 text-right">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {filteredBookings.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-surface-container-high/50">
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-teal-seat whitespace-nowrap">
                      {b.bookingId}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-on-surface">{b.customerName}</p>
                      <p className="text-xs text-on-surface-variant">{b.customerEmail}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-on-surface">{b.show.movieTitle}</p>
                      <p className="text-xs text-on-surface-variant">
                        {b.show.theatreName} · {b.show.date} · {b.show.time}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-on-surface whitespace-nowrap">
                      {b.seats.map((s) => s.id).join(', ')}
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-on-surface tabular-nums text-right whitespace-nowrap">
                      ₹{b.total}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-label font-semibold whitespace-nowrap">
                      <span
                        className={
                          b.status === 'Cancelled' ? 'text-error' : 'text-tertiary'
                        }
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectTicket(b)}
                          className="font-label text-xs font-semibold text-teal-seat hover:text-on-secondary-container cursor-pointer py-1 px-2"
                        >
                          Receipt
                        </button>
                        {b.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(b.bookingId)}
                            className="inline-flex items-center gap-1 font-label text-xs font-semibold text-on-surface-variant hover:text-error cursor-pointer py-1 px-2"
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
