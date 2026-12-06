import { useEffect, useMemo, useState } from 'react';
import { Calendar, Film, MapPin } from 'lucide-react';
import { getShowKey, MOVIES, SHOW_DATES, THEATRES } from '../data/cinemaData';
import { fetchSeatLayout } from '../services/bookingService';
import { AppView, Movie, ShowContext, ShowtimeSlot } from '../types/cinema';
import { CustomerFooter } from './CustomerFooter';
import { TopNavBar } from './TopNavBar';

interface ShowtimesViewProps {
  currentShow: ShowContext;
  onSelectShowtime: (show: ShowContext) => void;
  onNavigate: (view: AppView) => void;
  onNavigateMoviesSection: (section: 'home' | 'movies') => void;
  onQuickBookDefault: () => void;
  onOpenAdminPortal: () => void;
}

export function ShowtimesView({
  currentShow,
  onSelectShowtime,
  onNavigate,
  onNavigateMoviesSection,
  onQuickBookDefault,
  onOpenAdminPortal,
}: ShowtimesViewProps) {
  const [selectedMovieId, setSelectedMovieId] = useState<string>(currentShow.movieId);
  const [selectedDate, setSelectedDate] = useState<string>(currentShow.date);
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [posterErrors, setPosterErrors] = useState<Record<string, boolean>>({});
  const [availableSeatsByShow, setAvailableSeatsByShow] = useState<Record<string, number>>({});
  const [seatLayoutError, setSeatLayoutError] = useState<string | null>(null);

  const selectedMovie: Movie =
    MOVIES.find((m) => m.id === selectedMovieId) ?? MOVIES[0];

  const availableFormats = useMemo(
    () => ['All', ...selectedMovie.formats],
    [selectedMovie],
  );

  const filteredTheatres = useMemo(() => {
    return THEATRES.map((theatre) => {
      const shows = theatre.showsByMovie[selectedMovie.id] ?? [];
      const matchingShows =
        selectedFormat === 'All'
          ? shows
          : shows.filter((s) => s.format === selectedFormat);
      return { theatre, shows: matchingShows };
    }).filter((entry) => entry.shows.length > 0);
  }, [selectedMovie.id, selectedFormat]);

  useEffect(() => {
    let active = true;
    setSeatLayoutError(null);
    const showtimes = filteredTheatres.flatMap(({ theatre, shows }) =>
      shows.map((slot) => ({
        movieId: selectedMovie.id,
        movieTitle: selectedMovie.title,
        theatreId: theatre.id,
        theatreName: theatre.name,
        date: selectedDate,
        time: slot.time,
        format: slot.format,
        screen: slot.screen,
      })),
    );

    Promise.all(
      showtimes.map(async (show) => {
        const layout = await fetchSeatLayout(show);
        const available = layout.grid
          .flat()
          .filter((status) => status === 'A').length;
        return [getShowKey(show), available] as const;
      }),
    )
      .then((counts) => {
        if (active) setAvailableSeatsByShow(Object.fromEntries(counts));
      })
      .catch((error: unknown) => {
        if (active) {
          setSeatLayoutError(
            error instanceof Error ? error.message : 'Could not load showtime seat availability.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [filteredTheatres, selectedDate, selectedMovie.id, selectedMovie.title]);

  const handleMovieChange = (movieId: string) => {
    setSelectedMovieId(movieId);
    setSelectedFormat('All');
  };

  const handlePickSlot = (theatreId: string, theatreName: string, slot: ShowtimeSlot) => {
    onSelectShowtime({
      movieId: selectedMovie.id,
      movieTitle: selectedMovie.title,
      theatreId,
      theatreName,
      date: selectedDate,
      time: slot.time,
      format: slot.format,
      screen: slot.screen,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <TopNavBar
        activeView="showtimes"
        onNavigate={onNavigate}
        onNavigateMoviesSection={onNavigateMoviesSection}
        onQuickBook={onQuickBookDefault}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-10">
        {/* Movie Selector */}
        <section className="flex flex-col gap-5">
          <div>
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
              Theatre Showtimes
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">
              Select a film, date, and auditorium to open the interactive seat map
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MOVIES.map((movie) => {
              const isSelected = movie.id === selectedMovie.id;
              const hasImageError = posterErrors[movie.id];

              return (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => handleMovieChange(movie.id)}
                  className={`text-left rounded-xl border p-3.5 flex gap-3.5 items-stretch transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-surface-container-high border-primary ring-1 ring-primary/40'
                      : 'bg-surface-container border-outline-variant hover:bg-surface-container-high'
                  }`}
                >
                  <div className="w-16 aspect-[3/4] rounded-lg overflow-hidden bg-surface-container-low shrink-0 border border-outline-variant">
                    {!hasImageError ? (
                      <img
                        src={movie.posterUrl}
                        alt={`${movie.title} poster`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setPosterErrors((prev) => ({ ...prev, [movie.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-1 text-center">
                        <Film className="w-5 h-5 text-teal-seat" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between min-w-0 py-0.5">
                    <div>
                      <h2 className="font-headline text-sm font-semibold text-on-surface truncate">
                        {movie.title}
                      </h2>
                      <p className="font-body text-xs text-on-surface-variant mt-0.5 truncate">
                        {movie.genre} · {movie.duration}
                      </p>
                    </div>
                    <p className="font-label text-xs font-semibold text-teal-seat mt-2 truncate">
                      {movie.formats.join(' / ')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Date, Format, and Theatres Matrix */}
        <section className="flex flex-col gap-6">
          <div className="rounded-xl bg-surface-container border border-outline-variant p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider mr-1">
                <Calendar className="w-4 h-4 text-teal-seat" aria-hidden="true" />
                <span>Date</span>
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant">
                {SHOW_DATES.map((date) => {
                  const active = date === selectedDate;
                  return (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={`px-3 py-2 min-h-[40px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {date}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider mr-1">
                Format
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container-low border border-outline-variant overflow-x-auto">
                {availableFormats.map((fmt) => {
                  const active = fmt === selectedFormat;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setSelectedFormat(fmt)}
                      className={`px-3 py-2 min-h-[40px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-secondary text-on-secondary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {seatLayoutError && (
              <p role="alert" className="font-body text-xs text-error">
                Live seat availability is unavailable: {seatLayoutError}
              </p>
            )}
            {filteredTheatres.map(({ theatre, shows }) => (
              <div
                key={theatre.id}
                className="rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="flex flex-col gap-1.5 max-w-md">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-coral-bright shrink-0" aria-hidden="true" />
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      {theatre.name}
                    </h3>
                  </div>
                  <p className="font-body text-xs text-on-surface-variant">
                    {theatre.area} · {theatre.amenities}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {shows.map((slot) => {
                    const candidateShow: ShowContext = {
                      movieId: selectedMovie.id,
                      movieTitle: selectedMovie.title,
                      theatreId: theatre.id,
                      theatreName: theatre.name,
                      date: selectedDate,
                      time: slot.time,
                      format: slot.format,
                      screen: slot.screen,
                    };
                    const availableCount = availableSeatsByShow[getShowKey(candidateShow)];
                    const isCurrent =
                      currentShow.movieId === candidateShow.movieId &&
                      currentShow.theatreId === candidateShow.theatreId &&
                      currentShow.date === candidateShow.date &&
                      currentShow.time === candidateShow.time;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={availableCount === undefined || availableCount === 0}
                        onClick={() => handlePickSlot(theatre.id, theatre.name, slot)}
                        className={`px-4 py-2.5 min-h-[48px] rounded-lg border text-left transition-colors duration-150 cursor-pointer flex flex-col gap-0.5 whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'bg-primary/15 border-primary text-on-surface'
                            : 'bg-surface-container-low border-outline-variant hover:border-teal-seat hover:bg-surface-container-high text-on-surface'
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-semibold tabular-nums">
                            {slot.time}
                          </span>
                          <span className="font-label text-xs font-semibold text-teal-seat">
                            {slot.format}
                          </span>
                        </div>
                        <span className="font-body text-xs text-on-surface-variant tabular-nums">
                          {slot.screen} ·{' '}
                          {availableCount === undefined
                            ? 'Checking availability…'
                            : `${availableCount} seats left`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <CustomerFooter onOpenAdminPortal={onOpenAdminPortal} />
    </div>
  );
}
