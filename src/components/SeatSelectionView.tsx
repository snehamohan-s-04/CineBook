import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { CONVENIENCE_FEE_PER_TICKET, SEATS_PER_ROW } from '../data/cinemaData';
import { SeatSectionConfig, SeatSectionTier, SelectedSeat, ShowContext } from '../types/cinema';

interface SeatSelectionViewProps {
  show: ShowContext;
  sections: SeatSectionConfig[];
  selectedSeats: SelectedSeat[];
  onToggleSeat: (seatId: string, price: number, section: SeatSectionTier) => void;
  onClearSeats: () => void;
  onResetDefaultSeats: () => void;
  onBackToShowtimes: () => void;
  onProceedToCheckout: () => void;
}

export function SeatSelectionView({
  show,
  sections,
  selectedSeats,
  onToggleSeat,
  onClearSeats,
  onResetDefaultSeats,
  onBackToShowtimes,
  onProceedToCheckout,
}: SeatSelectionViewProps) {
  const selectedIds = new Set(selectedSeats.map((s) => s.id));
  const sortedSeats = [...selectedSeats].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const ticketCount = sortedSeats.length;
  const subtotal = sortedSeats.reduce((acc, s) => acc + s.price, 0);
  const convenienceFee = ticketCount * CONVENIENCE_FEE_PER_TICKET;
  const totalAmount = subtotal + convenienceFee;

  const isDefaultShow =
    show.movieId === 'dune-solaris' &&
    show.theatreId === 'pvr-icon-palladium' &&
    show.date === 'Fri, 28 Nov' &&
    show.time === '07:30 PM';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Contextual Seat Selection Header */}
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToShowtimes}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Showtimes</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface truncate">
                {show.movieTitle}
              </h1>
              <p className="font-body text-xs text-on-surface-variant truncate">
                {show.theatreName} · {show.date} · {show.time}
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center font-label text-xs font-semibold tracking-wide text-teal-seat whitespace-nowrap shrink-0">
            {show.format}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cinema Screen & Interactive Seat Map */}
        <section
          aria-label="Interactive Cinema Seat Map"
          className="lg:col-span-8 rounded-xl bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col gap-8"
        >
          {/* Cinema Screen Indicator */}
          <div className="flex flex-col items-center gap-2.5">
            <div
              aria-hidden="true"
              className="w-4/5 max-w-lg h-2 rounded-full bg-teal-seat/75 shadow-[0_8px_28px_rgba(20,184,166,0.22)]"
            />
            <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-widest text-center">
              All eyes this way — Cinema Screen
            </span>
          </div>

          {/* Seat Availability Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 py-2.5 px-4 rounded-lg bg-surface-container-low border border-outline-variant">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-[6px] bg-secondary border border-teal-seat inline-block"
              />
              <span className="font-body text-xs text-on-surface">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-[6px] bg-primary border border-coral-bright inline-block"
              />
              <span className="font-body text-xs text-on-surface">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-5 h-5 rounded-[6px] bg-seat-booked border border-outline inline-block"
              />
              <span className="font-body text-xs text-on-seat-booked">Already Booked</span>
            </div>
          </div>

          {/* Seat Sections */}
          <div className="flex flex-col gap-6 overflow-x-auto pb-2">
            {sections.map((section) => (
              <div key={section.name} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-outline-variant pb-1.5">
                  <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    {section.name}
                  </span>
                  <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                    ₹{section.price}
                  </span>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  {section.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-center gap-2 min-w-[500px]"
                    >
                      <span className="w-6 font-mono text-xs font-semibold text-on-surface-variant text-center">
                        {row.label}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: SEATS_PER_ROW }, (_, idx) => idx + 1).map((seatNum) => {
                          const seatId = `${row.label}${seatNum}`;
                          const isBooked = row.booked.includes(seatId);
                          const isSelected = selectedIds.has(seatId);
                          const aisleGap = seatNum === 5 ? 'mr-4' : '';

                          let stateClasses =
                            'bg-secondary border-teal-seat text-on-secondary hover:bg-teal-seat cursor-pointer';
                          if (isBooked) {
                            stateClasses =
                              'bg-seat-booked border-outline text-on-seat-booked cursor-not-allowed opacity-90';
                          } else if (isSelected) {
                            stateClasses =
                              'bg-primary border-coral-bright text-on-primary ring-2 ring-coral-bright/40 cursor-pointer';
                          }

                          return (
                            <button
                              key={seatId}
                              type="button"
                              disabled={isBooked}
                              onClick={() => onToggleSeat(seatId, section.price, section.name)}
                              aria-pressed={isSelected}
                              aria-label={`Seat ${seatId}, ${section.name} ₹${section.price}, ${
                                isBooked ? 'Already booked' : isSelected ? 'Selected' : 'Available'
                              }`}
                              className={`${aisleGap} w-10 h-10 rounded-[6px] border font-mono text-xs font-semibold tabular-nums flex items-center justify-center transition-colors duration-150 ${stateClasses}`}
                            >
                              {seatNum}
                            </button>
                          );
                        })}
                      </div>

                      <span className="w-6 font-mono text-xs font-semibold text-on-surface-variant text-center">
                        {row.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Live Booking Summary Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface">
                Booking Summary
              </h2>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Click available teal seats to add or remove
              </p>
            </div>
            {ticketCount > 0 ? (
              <button
                type="button"
                onClick={onClearSeats}
                className="text-xs font-label font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                Clear
              </button>
            ) : (
              isDefaultShow && (
                <button
                  type="button"
                  onClick={onResetDefaultSeats}
                  className="inline-flex items-center gap-1 text-xs font-label font-medium text-teal-seat hover:text-on-secondary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Suggested</span>
                </button>
              )
            )}
          </div>

          <div className="flex flex-col gap-2.5 py-4 border-y border-outline-variant">
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-sm text-on-surface-variant">Selected Seats</span>
              <span className="font-mono text-sm font-medium text-on-surface text-right">
                {ticketCount > 0 ? sortedSeats.map((s) => s.id).join(', ') : 'None selected'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-sm text-on-surface-variant">Tickets</span>
              <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                {ticketCount}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-sm text-on-surface-variant">Subtotal</span>
              <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                ₹{subtotal}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-sm text-on-surface-variant">Convenience Fee</span>
              <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                ₹{convenienceFee}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="font-title text-base font-semibold text-on-surface">Total Amount</span>
            <span className="font-headline text-2xl font-semibold text-coral-bright tabular-nums">
              ₹{totalAmount}
            </span>
          </div>

          <button
            type="button"
            disabled={ticketCount === 0}
            onClick={onProceedToCheckout}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:bg-coral-bright disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      </main>
    </div>
  );
}
