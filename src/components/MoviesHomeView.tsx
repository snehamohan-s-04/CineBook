import { useMemo, useState } from 'react';
import { ArrowRight, Film, Search } from 'lucide-react';
import { DEFAULT_SHOW_CONTEXT, MOVIES } from '../data/cinemaData';
import { AppView, Movie } from '../types/cinema';
import { CustomerFooter } from './CustomerFooter';
import { TopNavBar } from './TopNavBar';

interface MoviesHomeViewProps {
  activeHomeSection: 'home' | 'movies';
  onNavigate: (view: AppView) => void;
  onNavigateMoviesSection: (section: 'home' | 'movies') => void;
  onSelectMovieDetails: (movie: Movie) => void;
  onBookMovieShowtimes: (movie: Movie) => void;
  onQuickBookDefault: () => void;
  onOpenAdminPortal: () => void;
}

export function MoviesHomeView({
  activeHomeSection,
  onNavigate,
  onNavigateMoviesSection,
  onSelectMovieDetails,
  onBookMovieShowtimes,
  onQuickBookDefault,
  onOpenAdminPortal,
}: MoviesHomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [posterErrors, setPosterErrors] = useState<Record<string, boolean>>({});
  const [heroError, setHeroError] = useState(false);

  const featuredMovie = MOVIES[0];

  const formats = ['All', 'IMAX 2D', 'Dolby Atmos', '4DX 3D', 'Laser 2D'];

  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MOVIES.filter((movie) => {
      const matchesQuery =
        !query ||
        movie.title.toLowerCase().includes(query) ||
        movie.genre.toLowerCase().includes(query) ||
        movie.language.toLowerCase().includes(query);
      const matchesFormat =
        selectedFormat === 'All' || movie.formats.includes(selectedFormat);
      return matchesQuery && matchesFormat;
    });
  }, [searchQuery, selectedFormat]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <TopNavBar
        activeView="movies"
        activeHomeSection={activeHomeSection}
        onNavigate={onNavigate}
        onNavigateMoviesSection={onNavigateMoviesSection}
        onQuickBook={onQuickBookDefault}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-12">
        {/* Featured Theatrical Spotlight */}
        <section
          aria-label="Featured Film"
          className="relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant min-h-[380px] flex items-end"
        >
          {featuredMovie.heroUrl && !heroError ? (
            <img
              src={featuredMovie.heroUrl}
              alt={`${featuredMovie.title} theatrical backdrop`}
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-surface-container-high via-surface-container to-surface-dim" />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-surface-dim via-surface/75 to-surface/20"
          />

          <div className="relative z-10 p-6 md:p-10 max-w-2xl flex flex-col gap-4">
            <p className="font-label text-xs font-semibold text-teal-seat tracking-wide">
              Featured IMAX Release · {DEFAULT_SHOW_CONTEXT.theatreName}
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-on-surface tracking-tight text-balance">
              {featuredMovie.title}
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              {featuredMovie.genre} · {featuredMovie.duration} · {featuredMovie.certification} ·{' '}
              {featuredMovie.language}
            </p>
            <p className="font-body text-sm md:text-base text-on-surface/90 leading-relaxed max-w-xl">
              {featuredMovie.synopsis}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onQuickBookDefault}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>Select Seats · 07:30 PM</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectMovieDetails(featuredMovie)}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded bg-surface-container/90 border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>Movie Details</span>
              </button>
            </div>
          </div>
        </section>

        {/* Now Showing Catalog */}
        <section id="now-showing" className="scroll-mt-20 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">
                Now Showing
              </h2>
              <p className="font-body text-sm text-on-surface-variant mt-1">
                Browse active releases, inspect cast & formats, or jump directly to showtimes
              </p>
            </div>

            {/* Search and Format Filter */}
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
                  placeholder="Search movies or genres..."
                  aria-label="Search movies"
                  className="w-full sm:w-60 min-h-[42px] pl-9 pr-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-teal-seat"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline-variant overflow-x-auto">
                {formats.map((fmt) => {
                  const active = fmt === selectedFormat;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setSelectedFormat(fmt)}
                      className={`px-3 py-1.5 min-h-[34px] rounded-[6px] font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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

          {filteredMovies.length === 0 ? (
            <div className="rounded-xl bg-surface-container border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
              <Film className="w-8 h-8 text-teal-seat" aria-hidden="true" />
              <p className="font-headline text-lg font-semibold text-on-surface">
                No movies match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFormat('All');
                }}
                className="px-4 py-2 min-h-[40px] rounded bg-surface-container-high border border-outline-variant text-xs font-label font-semibold text-on-surface hover:border-teal-seat cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredMovies.map((movie) => {
                const hasError = posterErrors[movie.id];
                return (
                  <article
                    key={movie.id}
                    className="rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectMovieDetails(movie)}
                        className="w-full aspect-[3/4] bg-surface-container-low overflow-hidden block cursor-pointer"
                      >
                        {!hasError ? (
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
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-surface-container-high to-surface-dim">
                            <Film className="w-8 h-8 text-teal-seat mb-2" aria-hidden="true" />
                            <span className="font-headline text-base font-semibold text-on-surface">
                              {movie.title}
                            </span>
                          </div>
                        )}
                      </button>

                      <div className="p-5 flex flex-col gap-2">
                        <h3 className="font-headline text-lg font-semibold text-on-surface truncate">
                          {movie.title}
                        </h3>
                        <p className="font-body text-xs text-on-surface-variant">
                          {movie.genre} · {movie.duration} · {movie.certification}
                        </p>
                        <p className="font-label text-xs font-semibold text-teal-seat">
                          {movie.formats.join(' / ')}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectMovieDetails(movie)}
                        className="flex-1 px-3 py-2 min-h-[40px] rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookMovieShowtimes(movie)}
                        className="flex-1 px-3 py-2 min-h-[40px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer"
                      >
                        Showtimes
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <CustomerFooter onOpenAdminPortal={onOpenAdminPortal} />
    </div>
  );
}
