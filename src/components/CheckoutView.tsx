import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  CreditCard,
  Film,
  Lock,
  Minus,
  Plus,
  Smartphone,
} from 'lucide-react';
import {
  CONVENIENCE_FEE_PER_TICKET,
  MOVIES,
  SNACK_ADDONS,
} from '../data/cinemaData';
import {
  ConfirmedBooking,
  CreateReservationRequest,
  SelectedSeat,
  ShowContext,
  SnackItem,
} from '../types/cinema';

interface CheckoutViewProps {
  show: ShowContext;
  selectedSeats: SelectedSeat[];
  onBackToSeats: () => void;
  onConfirmBooking: (request: CreateReservationRequest) => Promise<ConfirmedBooking>;
}

const PROMO_CODES: Record<string, number> = {
  CINE50: 50,
  IMAX100: 100,
};

export function CheckoutView({
  show,
  selectedSeats,
  onBackToSeats,
  onConfirmBooking,
}: CheckoutViewProps) {
  const [snackCounts, setSnackCounts] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [upiId, setUpiId] = useState('viewer@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8891');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const movie = MOVIES.find((m) => m.id === show.movieId) ?? MOVIES[0];
  const sortedSeats = useMemo(
    () =>
      [...selectedSeats].sort((a, b) =>
        a.id.localeCompare(b.id, undefined, { numeric: true }),
      ),
    [selectedSeats],
  );

  const ticketSubtotal = sortedSeats.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = sortedSeats.length * CONVENIENCE_FEE_PER_TICKET;

  const selectedSnacks = useMemo(() => {
    return SNACK_ADDONS.map((item) => ({
      item,
      quantity: snackCounts[item.id] ?? 0,
    })).filter((entry) => entry.quantity > 0);
  }, [snackCounts]);

  const snackSubtotal = selectedSnacks.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );

  const discount = appliedPromo ? PROMO_CODES[appliedPromo] ?? 0 : 0;
  const totalAmount = Math.max(0, ticketSubtotal + snackSubtotal + convenienceFee - discount);

  const updateSnack = (item: SnackItem, delta: number) => {
    setSnackCounts((prev) => {
      const next = Math.max(0, Math.min(8, (prev[item.id] ?? 0) + delta));
      return { ...prev, [item.id]: next };
    });
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoMessage('Enter a promo code such as CINE50 or IMAX100.');
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoMessage(`Applied ${code} for ₹${PROMO_CODES[code]} off.`);
    } else {
      setAppliedPromo(null);
      setPromoMessage('Code not recognized. Try CINE50 or IMAX100.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const trimmedPhone = customerPhone.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name for the e-ticket.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address for ticket delivery.');
      return;
    }
    if (!/^[+\d\s-]{8,15}$/.test(trimmedPhone)) {
      setFormError('Please enter a valid mobile number (8–15 digits).');
      return;
    }

    setIsProcessing(true);
    try {
      await onConfirmBooking({
        show,
        seats: sortedSeats.map((seat) => seat.id),
        customerName: trimmedName,
        customerEmail: trimmedEmail,
        customerPhone: trimmedPhone,
        paymentMethod,
        snacks: selectedSnacks.map(({ item, quantity }) => ({ id: item.id, quantity })),
        promoCode: appliedPromo ?? undefined,
      });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'The Java backend could not confirm this booking.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Contextual Checkout Header */}
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToSeats}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Edit Seats</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-lg font-semibold text-on-surface truncate">
                Checkout — {show.movieTitle}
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Column: Concessions, Delivery, Payment */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* Optional Concessions */}
            <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-on-surface">
                    Pre-Order Snacks & Beverages
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant mt-1">
                    Optional — skip the foyer queue with express counter pickup
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SNACK_ADDONS.map((snack) => {
                  const qty = snackCounts[snack.id] ?? 0;
                  return (
                    <div
                      key={snack.id}
                      className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-sm font-semibold text-on-surface truncate">
                          {snack.name}
                        </p>
                        <p className="font-body text-xs text-on-surface-variant mt-0.5 truncate">
                          {snack.detail}
                        </p>
                        <p className="font-mono text-xs font-semibold text-teal-seat tabular-nums mt-1.5">
                          ₹{snack.price}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateSnack(snack, -1)}
                          disabled={qty === 0}
                          aria-label={`Remove ${snack.name}`}
                          className="w-10 h-10 rounded-[6px] border border-outline-variant bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors duration-150"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateSnack(snack, 1)}
                          aria-label={`Add ${snack.name}`}
                          className="w-10 h-10 rounded-[6px] border border-teal-seat bg-secondary/20 flex items-center justify-center text-teal-seat hover:bg-secondary hover:text-on-secondary cursor-pointer transition-colors duration-150"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Contact & Ticket Delivery */}
            <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-xl font-semibold text-on-surface">
                  Contact & E-Ticket Delivery
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-1">
                  Your QR pass and booking receipt will be issued immediately after payment
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label htmlFor="customer-name" className="font-label text-xs font-semibold text-on-surface-variant">
                    Full Name
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline text-sm focus:border-teal-seat"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="customer-email" className="font-label text-xs font-semibold text-on-surface-variant">
                    Email Address
                  </label>
                  <input
                    id="customer-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline text-sm focus:border-teal-seat"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="customer-phone" className="font-label text-xs font-semibold text-on-surface-variant">
                    Mobile Number
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline text-sm font-mono tabular-nums focus:border-teal-seat"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-xl font-semibold text-on-surface">
                  Payment Method
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-1">
                  Select a payment option to finalize your seats
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-surface-container-low border border-outline-variant">
                {(
                  [
                    { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                    { id: 'Card', label: 'Card', icon: CreditCard },
                    { id: 'NetBanking', label: 'Net Banking', icon: Building2 },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 min-h-[44px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'UPI' && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="upi-id" className="font-label text-xs font-semibold text-on-surface-variant">
                    UPI ID
                  </label>
                  <input
                    id="upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-mono text-sm focus:border-teal-seat"
                  />
                </div>
              )}

              {paymentMethod === 'Card' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="card-number" className="font-label text-xs font-semibold text-on-surface-variant">
                      Card Number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-mono text-sm tabular-nums focus:border-teal-seat"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="card-expiry" className="font-label text-xs font-semibold text-on-surface-variant">
                      Expiry
                    </label>
                    <input
                      id="card-expiry"
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-mono text-sm tabular-nums focus:border-teal-seat"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'NetBanking' && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="bank-select" className="font-label text-xs font-semibold text-on-surface-variant">
                    Select Bank
                  </label>
                  <select
                    id="bank-select"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface text-sm focus:border-teal-seat"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-6">
            <div className="flex gap-4 items-center pb-5 border-b border-outline-variant">
              <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant shrink-0">
                {!posterFailed ? (
                  <img
                    src={movie.posterUrl}
                    alt={`${movie.title} poster`}
                    referrerPolicy="no-referrer"
                    onError={() => setPosterFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Film className="w-5 h-5 text-teal-seat" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h2 className="font-headline text-lg font-semibold text-on-surface truncate">
                  {show.movieTitle}
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  {show.format} · {movie.language} · {movie.certification}
                </p>
                <p className="font-body text-xs text-on-surface mt-1.5">
                  {show.theatreName}
                </p>
                <p className="font-body text-xs text-teal-seat mt-0.5">
                  {show.date} · {show.time} · {show.screen}
                </p>
              </div>
            </div>

            {/* Promo Code */}
            <div className="flex flex-col gap-2">
              <label htmlFor="promo-code" className="font-label text-xs font-semibold text-on-surface-variant">
                Promo Code (try CINE50 or IMAX100)
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-code"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface font-mono text-xs uppercase placeholder:normal-case placeholder:text-outline focus:border-teal-seat"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 min-h-[42px] rounded-lg bg-surface-container-high border border-outline-variant hover:border-teal-seat text-on-surface font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p
                  className={`font-body text-xs flex items-center gap-1.5 ${
                    appliedPromo ? 'text-tertiary' : 'text-on-surface-variant'
                  }`}
                >
                  {appliedPromo && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{promoMessage}</span>
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="flex flex-col gap-2.5 py-4 border-y border-outline-variant">
              <div className="flex items-center justify-between gap-3">
                <span className="font-body text-sm text-on-surface-variant">
                  Seats ({sortedSeats.length})
                </span>
                <span className="font-mono text-sm font-medium text-on-surface text-right">
                  {sortedSeats.map((s) => s.id).join(', ')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-body text-sm text-on-surface-variant">Tickets Subtotal</span>
                <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                  ₹{ticketSubtotal}
                </span>
              </div>
              {snackSubtotal > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-sm text-on-surface-variant">
                    Snacks & Beverages
                  </span>
                  <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                    ₹{snackSubtotal}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="font-body text-sm text-on-surface-variant">Convenience Fee</span>
                <span className="font-mono text-sm font-medium text-on-surface tabular-nums">
                  ₹{convenienceFee}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-sm text-tertiary">
                    Promo Discount ({appliedPromo})
                  </span>
                  <span className="font-mono text-sm font-medium text-tertiary tabular-nums">
                    -₹{discount}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-title text-base font-semibold text-on-surface">Total Payable</span>
              <span className="font-headline text-2xl font-semibold text-coral-bright tabular-nums">
                ₹{totalAmount}
              </span>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-lg bg-error-container/70 border border-error/50 px-4 py-3 font-body text-xs text-on-error-container"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing || sortedSeats.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors duration-150 hover:bg-coral-bright disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{isProcessing ? 'Confirming Booking...' : `Pay ₹${totalAmount}`}</span>
            </button>
          </aside>
        </form>
      </main>
    </div>
  );
}
