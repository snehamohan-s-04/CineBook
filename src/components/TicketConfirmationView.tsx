import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Film, Printer, Ticket } from 'lucide-react';
import { MOVIES } from '../data/cinemaData';
import { ConfirmedBooking } from '../types/cinema';

interface TicketConfirmationViewProps {
  booking: ConfirmedBooking;
  onBrowseShowtimes: () => void;
  onViewHistory: () => void;
  onBackToAdmin?: () => void;
}

function buildQrGrid(seed: string): boolean[][] {
  const size = 11;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const markFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        grid[r0 + r][c0 + c] = true;
      }
    }
  };
  markFinder(0, 0);
  markFinder(0, size - 3);
  markFinder(size - 3, 0);

  let hash = 17;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 37 + seed.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 4 && c < 4) ||
        (r < 4 && c >= size - 4) ||
        (r >= size - 4 && c < 4);
      if (inFinder) continue;
      hash = (hash * 1664525 + 1013904223) >>> 0;
      grid[r][c] = (hash & 1) === 1;
    }
  }
  return grid;
}

export function TicketConfirmationView({
  booking,
  onBrowseShowtimes,
  onViewHistory,
  onBackToAdmin,
}: TicketConfirmationViewProps) {
  const [posterError, setPosterError] = useState(false);
  const movie = MOVIES.find((m) => m.id === booking.show.movieId) ?? MOVIES[0];
  const qrGrid = useMemo(() => buildQrGrid(booking.bookingId), [booking.bookingId]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Header */}
      <header className="no-print sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToAdmin ?? onBrowseShowtimes}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{onBackToAdmin ? 'Admin Dashboard' : 'Showtimes'}</span>
          </button>

          <span className="font-display text-lg font-bold text-on-surface">CineBook</span>

          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Ticket className="w-4 h-4 text-teal-seat" aria-hidden="true" />
            <span>My Bookings</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-10 flex flex-col gap-6">
        {/* Confirmation Banner */}
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-tertiary shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
              {booking.status === 'Cancelled' ? 'Booking Cancelled' : 'Booking Confirmed'}
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">
              {booking.status === 'Cancelled'
                ? 'These seats have been released back to the showtime map.'
                : `Your seats are reserved for ${booking.show.movieTitle}. Present this QR pass at entry.`}
            </p>
          </div>
        </div>

        {/* E-Ticket Pass Card */}
        <article className="rounded-xl bg-surface-container border border-outline-variant overflow-hidden">
          <div className="p-6 md:p-8 flex flex-col sm:flex-row gap-6 justify-between border-b border-dashed border-outline">
            <div className="flex gap-4 items-start">
              <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant shrink-0">
                {!posterError ? (
                  <img
                    src={movie.posterUrl}
                    alt={`${movie.title} poster`}
                    referrerPolicy="no-referrer"
                    onError={() => setPosterError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Film className="w-6 h-6 text-teal-seat" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div>
                <p className="font-mono text-xs font-semibold text-teal-seat">
                  {booking.bookingId} · {booking.status}
                </p>
                <h2 className="font-headline text-xl font-bold text-on-surface mt-1">
                  {booking.show.movieTitle}
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-1">
                  {booking.show.format} · {movie.language} · {movie.certification}
                </p>
                <p className="font-body text-sm text-on-surface mt-3">
                  {booking.show.theatreName}
                </p>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  {booking.show.date} · {booking.show.time} · {booking.show.screen}
                </p>
              </div>
            </div>

            {/* Vector QR Pass */}
            <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 shrink-0 bg-surface-container-low border border-outline-variant rounded-lg p-3">
              <svg
                width="88"
                height="88"
                viewBox="0 0 11 11"
                role="img"
                aria-label={`QR Code for booking ${booking.bookingId}`}
                className="rounded bg-on-surface p-1"
              >
                {qrGrid.map((row, r) =>
                  row.map((filled, c) =>
                    filled ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c}
                        y={r}
                        width={0.92}
                        height={0.92}
                        fill="#0F131E"
                      />
                    ) : null,
                  ),
                )}
              </svg>
              <span className="font-mono text-xs text-on-surface-variant">
                Scan at entry
              </span>
            </div>
          </div>

          <div className="p-6 md:p-8 flex flex-col gap-4 bg-surface-container-low/50">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="font-label text-xs text-on-surface-variant">Seats</p>
                <p className="font-mono text-sm font-semibold text-on-surface mt-1">
                  {booking.seats.map((s) => s.id).join(', ')}
                </p>
              </div>
              <div>
                <p className="font-label text-xs text-on-surface-variant">Tickets</p>
                <p className="font-mono text-sm font-semibold text-on-surface tabular-nums mt-1">
                  {booking.seats.length}
                </p>
              </div>
              <div>
                <p className="font-label text-xs text-on-surface-variant">Payment</p>
                <p className="font-body text-sm font-medium text-on-surface mt-1">
                  {booking.paymentMethod}
                </p>
              </div>
              <div>
                <p className="font-label text-xs text-on-surface-variant">Amount Paid</p>
                <p className="font-mono text-base font-semibold text-coral-bright tabular-nums mt-1">
                  ₹{booking.total}
                </p>
              </div>
            </div>

            {booking.snacks.length > 0 && (
              <div className="pt-3 border-t border-outline-variant">
                <p className="font-label text-xs text-on-surface-variant">Pre-ordered Concessions</p>
                <p className="font-body text-sm text-on-surface mt-1">
                  {booking.snacks
                    .map((s) => `${s.quantity} × ${s.item.name}`)
                    .join(' · ')}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span>
                Issued to {booking.customerName} ({booking.customerEmail})
              </span>
              <span className="font-mono">{booking.customerPhone}</span>
            </div>
          </div>
        </article>

        {/* Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded bg-surface-container border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-sm font-semibold transition-colors duration-150 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print E-Ticket</span>
          </button>

          <button
            type="button"
            onClick={onBrowseShowtimes}
            className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer"
          >
            <span>Book Another Show</span>
          </button>
        </div>
      </main>
    </div>
  );
}
