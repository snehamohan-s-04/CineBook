import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AdminLoginView } from './components/AdminLoginView';
import { BookingHistoryView } from './components/BookingHistoryView';
import { CheckoutView } from './components/CheckoutView';
import { MovieDetailsView } from './components/MovieDetailsView';
import { MoviesHomeView } from './components/MoviesHomeView';
import { SeatSelectionView } from './components/SeatSelectionView';
import { ShowtimesView } from './components/ShowtimesView';
import { TicketConfirmationView } from './components/TicketConfirmationView';
import {
  DEFAULT_SHOW_CONTEXT,
  getSectionsForShow,
  getShowKey,
  MOVIES,
} from './data/cinemaData';
import {
  clearAdminSession,
  isAdminAuthorized,
  loadAdminSession,
} from './services/authService';
import {
  loadDraftState,
  cancelReservation,
  createReservation,
  fetchReservationLedger,
  fetchSeatLayout,
  getBookedSeatIds,
  loadCustomerBookingIds,
  resetReservationLedger,
  saveCustomerBookingIds,
  saveDraftState,
} from './services/bookingService';
import {
  AppView,
  AuthSession,
  ConfirmedBooking,
  CreateReservationRequest,
  Movie,
  SeatSectionTier,
  SelectedSeat,
  ShowContext,
} from './types/cinema';

const DEFAULT_SELECTED_SEATS: SelectedSeat[] = [
  { id: 'C5', price: 300, section: 'Standard Executive' },
  { id: 'C6', price: 300, section: 'Standard Executive' },
];

export default function App() {
  const [adminSession, setAdminSession] = useState<AuthSession | null>(() =>
    loadAdminSession(),
  );

  const [view, setView] = useState<AppView>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      return isAdminAuthorized(loadAdminSession()) ? 'admin-dashboard' : 'admin-login';
    }
    return 'movies';
  });

  const [activeHomeSection, setActiveHomeSection] = useState<'home' | 'movies'>('home');
  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState<Movie>(MOVIES[0]);
  const [ticketOpenedFromAdmin, setTicketOpenedFromAdmin] = useState(false);

  const initialDraft = useMemo(() => loadDraftState(), []);
  const [activeShow, setActiveShow] = useState<ShowContext>(
    initialDraft?.show ?? DEFAULT_SHOW_CONTEXT,
  );
  const [bookedSeatsByShow, setBookedSeatsByShow] = useState<Record<string, string[]>>({});
  const [bookings, setBookings] = useState<ConfirmedBooking[]>([]);
  const [customerBookingIds, setCustomerBookingIds] = useState<string[]>(
    loadCustomerBookingIds,
  );
  const [backendReady, setBackendReady] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendRetryKey, setBackendRetryKey] = useState(0);
  const backendReadyRef = useRef(false);

  const sections = useMemo(
    () => getSectionsForShow(activeShow, bookedSeatsByShow),
    [activeShow, bookedSeatsByShow],
  );

  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
    const startShow = initialDraft?.show ?? DEFAULT_SHOW_CONTEXT;
    const startSections = getSectionsForShow(startShow, {});
    const bookedSet = new Set(
      startSections.flatMap((sec) => sec.rows.flatMap((r) => r.booked)),
    );

    if (initialDraft?.seatIds && initialDraft.seatIds.length > 0) {
      const restored: SelectedSeat[] = [];
      startSections.forEach((sec) => {
        sec.rows.forEach((row) => {
          for (let i = 1; i <= 10; i++) {
            const id = `${row.label}${i}`;
            if (initialDraft.seatIds?.includes(id) && !bookedSet.has(id)) {
              restored.push({ id, price: sec.price, section: sec.name });
            }
          }
        });
      });
      return restored;
    }

    return DEFAULT_SELECTED_SEATS.filter((s) => !bookedSet.has(s.id));
  });

  const [activeTicket, setActiveTicket] = useState<ConfirmedBooking | null>(null);

  // Customer history includes only bookings created in this browser session.
  const customerBookings = useMemo(() => {
    const ownSet = new Set(customerBookingIds);
    return bookings.filter((b) => ownSet.has(b.bookingId));
  }, [bookings, customerBookingIds]);

  useEffect(() => {
    saveDraftState(
      activeShow,
      selectedSeats.map((s) => s.id),
    );
  }, [activeShow, selectedSeats]);

  useEffect(() => {
    let active = true;
    const loadBackendState = async () => {
      try {
        const [ledger, layout] = await Promise.all([
          fetchReservationLedger(),
          fetchSeatLayout(activeShow),
        ]);
        if (!active) return;
        setBookings(ledger);
        setBookedSeatsByShow((current) => ({
          ...current,
          [layout.showKey]: getBookedSeatIds(layout),
        }));
        setBackendError(null);
        setBackendReady(true);
        backendReadyRef.current = true;
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : 'Could not connect to the CineBook backend.';
        setBackendError(message);
        if (backendReadyRef.current) {
          window.alert(`Could not refresh CineBook data: ${message}`);
        }
      }
    };
    void loadBackendState();
    return () => {
      active = false;
    };
  }, [activeShow, backendRetryKey]);

  useEffect(() => {
    const bookedSet = new Set(sections.flatMap((section) => section.rows.flatMap((row) => row.booked)));
    setSelectedSeats((current) => current.filter((seat) => !bookedSet.has(seat.id)));
  }, [sections]);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setView(isAdminAuthorized(adminSession) ? 'admin-dashboard' : 'admin-login');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [adminSession]);

  const navigateTo = (nextView: AppView) => {
    setTicketOpenedFromAdmin(false);
    if (nextView === 'admin-dashboard' && !isAdminAuthorized(adminSession)) {
      setView('admin-login');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (nextView !== 'admin-login' && nextView !== 'admin-dashboard' && window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleNavigateMoviesSection = (section: 'home' | 'movies') => {
    setActiveHomeSection(section);
    setView('movies');
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.setTimeout(() => {
        document.getElementById('now-showing')?.scrollIntoView({ behavior: 'smooth' });
      }, 30);
    }
  };

  const handleOpenAdminPortal = () => {
    window.location.hash = 'admin';
    if (isAdminAuthorized(adminSession)) {
      setView('admin-dashboard');
    } else {
      setView('admin-login');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleSeat = (
    seatId: string,
    price: number,
    section: SeatSectionTier,
  ) => {
    const bookedSet = new Set(
      sections.flatMap((sec) => sec.rows.flatMap((r) => r.booked)),
    );
    if (bookedSet.has(seatId)) return;

    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seatId);
      if (exists) {
        return prev.filter((s) => s.id !== seatId);
      }
      return [...prev, { id: seatId, price, section }];
    });
  };

  const handleClearSeats = () => {
    setSelectedSeats([]);
  };

  const handleResetDefaultSeats = () => {
    const bookedSet = new Set(
      sections.flatMap((sec) => sec.rows.flatMap((r) => r.booked)),
    );
    setSelectedSeats(DEFAULT_SELECTED_SEATS.filter((s) => !bookedSet.has(s.id)));
  };

  const handleSelectShowtime = async (nextShow: ShowContext) => {
    let bookedIds: string[];
    try {
      const layout = await fetchSeatLayout(nextShow);
      bookedIds = getBookedSeatIds(layout);
      setBookedSeatsByShow((current) => ({
        ...current,
        [layout.showKey]: bookedIds,
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not load seats for this showtime.';
      window.alert(`Seat layout unavailable: ${message}`);
      return;
    }

    const bookedSet = new Set(bookedIds);

    const isSameShow = getShowKey(nextShow) === getShowKey(activeShow);
    setActiveShow(nextShow);

    if (!isSameShow) {
      const isDefault = getShowKey(nextShow) === getShowKey(DEFAULT_SHOW_CONTEXT);
      if (isDefault) {
        setSelectedSeats(DEFAULT_SELECTED_SEATS.filter((s) => !bookedSet.has(s.id)));
      } else {
        setSelectedSeats([]);
      }
    } else {
      setSelectedSeats((prev) => prev.filter((s) => !bookedSet.has(s.id)));
    }

    navigateTo('seat-selection');
  };

  const handleQuickBookDefault = () => {
    handleSelectShowtime(DEFAULT_SHOW_CONTEXT);
  };

  const handleConfirmBooking = async (request: CreateReservationRequest) => {
    const booking = await createReservation(request);
    const showKey = getShowKey(booking.show);
    const bookedIds = booking.seats.map((seat) => seat.id);
    const nextCustomerIds = [booking.bookingId, ...customerBookingIds];

    setBookedSeatsByShow((current) => ({
      ...current,
      [showKey]: Array.from(new Set([...(current[showKey] ?? []), ...bookedIds])),
    }));
    setBookings((current) => [booking, ...current.filter((item) => item.bookingId !== booking.bookingId)]);
    setCustomerBookingIds(nextCustomerIds);
    saveCustomerBookingIds(nextCustomerIds);
    setSelectedSeats([]);
    setActiveTicket(booking);
    setTicketOpenedFromAdmin(false);
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'auto' });
    return booking;
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const cancelled = await cancelReservation(bookingId);
      const showKey = getShowKey(cancelled.show);
      const releasedSeatIds = new Set(cancelled.seats.map((seat) => seat.id));
      setBookings((current) =>
        current.map((booking) =>
          booking.bookingId === bookingId ? cancelled : booking,
        ),
      );
      setBookedSeatsByShow((current) => ({
        ...current,
        [showKey]: (current[showKey] ?? []).filter((seatId) => !releasedSeatIds.has(seatId)),
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not cancel this reservation.';
      window.alert(`Cancellation failed: ${message}`);
    }
  };

  const handleResetDemoData = async () => {
    if (!isAdminAuthorized(adminSession)) return;
    try {
      await resetReservationLedger();
      setBookings([]);
      setBookedSeatsByShow({});
      setCustomerBookingIds([]);
      saveCustomerBookingIds([]);
      setActiveShow(DEFAULT_SHOW_CONTEXT);
      setSelectedSeats(DEFAULT_SELECTED_SEATS);
      setActiveTicket(null);
      setBackendRetryKey((current) => current + 1);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not reset the reservation ledger.';
      window.alert(`Reset failed: ${message}`);
    }
  };

  if (!backendReady) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface px-6">
        <h1 className="font-display text-2xl font-bold">Connecting to CineBook</h1>
        <p role={backendError ? 'alert' : undefined} className="font-body text-sm text-on-surface-variant mt-3 text-center">
          {backendError ?? 'Loading live seats and reservations from the Java backend...'}
        </p>
        {backendError && (
          <button
            type="button"
            onClick={() => setBackendRetryKey((current) => current + 1)}
            className="mt-5 px-5 py-2.5 min-h-[44px] rounded bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer"
          >
            Retry Connection
          </button>
        )}
      </main>
    );
  }

  // --- ADMIN INTERFACE ---
  if (view === 'admin-login') {
    return (
      <AdminLoginView
        onBackToCustomer={() => navigateTo('movies')}
        onLoginSuccess={(session) => {
          setAdminSession(session);
          setView('admin-dashboard');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  if (view === 'admin-dashboard') {
    if (!isAdminAuthorized(adminSession) || !adminSession) {
      return (
        <AdminLoginView
          onBackToCustomer={() => navigateTo('movies')}
          onLoginSuccess={(session) => {
            setAdminSession(session);
            setView('admin-dashboard');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      );
    }

    return (
      <AdminDashboardView
        session={adminSession}
        bookings={bookings}
        activeShow={activeShow}
        onBackToCustomer={() => navigateTo('movies')}
        onSignOut={() => {
          clearAdminSession();
          setAdminSession(null);
          setView('admin-login');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onInspectTicket={(booking) => {
          setActiveTicket(booking);
          setTicketOpenedFromAdmin(true);
          setView('confirmation');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onCancelBooking={handleCancelBooking}
        onResetDemoData={handleResetDemoData}
      />
    );
  }

  // --- CUSTOMER INTERFACE ---
  if (view === 'movies') {
    return (
      <MoviesHomeView
        activeHomeSection={activeHomeSection}
        onNavigate={navigateTo}
        onNavigateMoviesSection={handleNavigateMoviesSection}
        onSelectMovieDetails={(movie) => {
          setSelectedMovieForDetails(movie);
          navigateTo('movie-details');
        }}
        onBookMovieShowtimes={(movie) => {
          setActiveShow((prev) => ({
            ...prev,
            movieId: movie.id,
            movieTitle: movie.title,
          }));
          navigateTo('showtimes');
        }}
        onQuickBookDefault={handleQuickBookDefault}
        onOpenAdminPortal={handleOpenAdminPortal}
      />
    );
  }

  if (view === 'movie-details') {
    return (
      <MovieDetailsView
        movie={selectedMovieForDetails}
        onBackToMovies={() => navigateTo('movies')}
        onExploreShowtimes={(movie) => {
          setActiveShow((prev) => ({
            ...prev,
            movieId: movie.id,
            movieTitle: movie.title,
          }));
          navigateTo('showtimes');
        }}
        onQuickBookShowtime={(
          movieId,
          movieTitle,
          theatreId,
          theatreName,
          time,
          format,
          screen,
        ) => {
          handleSelectShowtime({
            movieId,
            movieTitle,
            theatreId,
            theatreName,
            date: DEFAULT_SHOW_CONTEXT.date,
            time,
            format,
            screen,
          });
        }}
      />
    );
  }

  if (view === 'showtimes') {
    return (
      <ShowtimesView
        currentShow={activeShow}
        onSelectShowtime={handleSelectShowtime}
        onNavigate={navigateTo}
        onNavigateMoviesSection={handleNavigateMoviesSection}
        onQuickBookDefault={handleQuickBookDefault}
        onOpenAdminPortal={handleOpenAdminPortal}
      />
    );
  }

  if (view === 'seat-selection') {
    return (
      <SeatSelectionView
        show={activeShow}
        sections={sections}
        selectedSeats={selectedSeats}
        onToggleSeat={handleToggleSeat}
        onClearSeats={handleClearSeats}
        onResetDefaultSeats={handleResetDefaultSeats}
        onBackToShowtimes={() => navigateTo('showtimes')}
        onProceedToCheckout={() => navigateTo('checkout')}
      />
    );
  }

  if (view === 'checkout') {
    return (
      <CheckoutView
        show={activeShow}
        selectedSeats={selectedSeats}
        onBackToSeats={() => navigateTo('seat-selection')}
        onConfirmBooking={handleConfirmBooking}
      />
    );
  }

  if (view === 'confirmation' && activeTicket) {
    return (
      <TicketConfirmationView
        booking={activeTicket}
        onBrowseShowtimes={() => navigateTo('showtimes')}
        onViewHistory={() => navigateTo('booking-history')}
        onBackToAdmin={
          ticketOpenedFromAdmin && isAdminAuthorized(adminSession)
            ? () => {
                setTicketOpenedFromAdmin(false);
                setView('admin-dashboard');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }
            : undefined
        }
      />
    );
  }

  return (
    <BookingHistoryView
      bookings={customerBookings}
      onNavigate={navigateTo}
      onNavigateMoviesSection={handleNavigateMoviesSection}
      onQuickBookDefault={handleQuickBookDefault}
      onInspectTicket={(booking) => {
        setActiveTicket(booking);
        setTicketOpenedFromAdmin(false);
        setView('confirmation');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }}
      onCancelBooking={handleCancelBooking}
      onOpenAdminPortal={handleOpenAdminPortal}
    />
  );
}
