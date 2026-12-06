import { useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Clock, Film, Users } from 'lucide-react';
import { THEATRES } from '../data/cinemaData';
import { Movie } from '../types/cinema';

interface MovieDetailsViewProps {
  movie: Movie;
  onBackToMovies: () => void;
  onExploreShowtimes: (movie: Movie) => void;
  onQuickBookShowtime: (movieId: string, movieTitle: string, theatreId: string, theatreName: string, time: string, format: string, screen: string) => void;
}

export function MovieDetailsView({
  movie,
  onBackToMovies,
  onExploreShowtimes,
  onQuickBookShowtime,
}: MovieDetailsViewProps) {
  const [posterError, setPosterError] = useState(false);

  const featuredTheatre = THEATRES[0];
  const featuredSlots = featuredTheatre.showsByMovie[movie.id] ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Contextual Header */}
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToMovies}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Movies</span>
            </button>
            <span className="font-display text-lg font-bold text-on-surface truncate">
              {movie.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onExploreShowtimes(movie)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Tickets</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-10 flex flex-col gap-10">
        {/* 2-Column Editorial Film Detail Split */}
        <section className="rounded-xl bg-surface-container border border-outline-variant p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          <div className="md:col-span-4 rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant aspect-[3/4] md:aspect-auto">
            {!posterError ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} theatrical poster`}
                referrerPolicy="no-referrer"
                onError={() => setPosterError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center">
                <Film className="w-10 h-10 text-teal-seat mb-3" aria-hidden="true" />
                <span className="font-headline text-xl font-semibold text-on-surface">
                  {movie.title}
                </span>
              </div>
            )}
          </div>

          <div className="md:col-span-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <p className="font-label text-xs font-semibold text-teal-seat tracking-wide">
                {movie.formats.join(' · ')}
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-on-surface tracking-tight text-balance">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-on-surface-variant">
                <span>{movie.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-seat" aria-hidden="true" />
                  <span>{movie.duration}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{movie.certification}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.language}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-teal-seat" aria-hidden="true" />
                  <span>Released {movie.releaseDate}</span>
                </span>
              </div>

              <div className="pt-2 border-t border-outline-variant">
                <h2 className="font-headline text-base font-semibold text-on-surface">
                  Synopsis
                </h2>
                <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed mt-2">
                  {movie.synopsis}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant">
                <div>
                  <h3 className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Director
                  </h3>
                  <p className="font-body text-sm font-medium text-on-surface mt-1">
                    {movie.director}
                  </p>
                </div>
                <div>
                  <h3 className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-teal-seat" aria-hidden="true" />
                    <span>Principal Cast</span>
                  </h3>
                  <p className="font-body text-sm font-medium text-on-surface mt-1">
                    {movie.cast.join(', ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Showtimes at Flagship Theatre */}
            <div className="pt-5 border-t border-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Today at {featuredTheatre.name}
                </span>
                <button
                  type="button"
                  onClick={() => onExploreShowtimes(movie)}
                  className="font-label text-xs font-semibold text-teal-seat hover:text-on-secondary-container cursor-pointer"
                >
                  View all 3 theatres →
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {featuredSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      onQuickBookShowtime(
                        movie.id,
                        movie.title,
                        featuredTheatre.id,
                        featuredTheatre.name,
                        slot.time,
                        slot.format,
                        slot.screen,
                      )
                    }
                    className="px-4 py-2.5 min-h-[44px] rounded-lg bg-surface-container-low border border-outline-variant hover:border-teal-seat hover:bg-surface-container-high text-left transition-colors duration-150 cursor-pointer"
                  >
                    <span className="font-mono text-sm font-semibold text-on-surface tabular-nums block">
                      {slot.time}
                    </span>
                    <span className="font-label text-xs text-teal-seat block">
                      {slot.format} · {slot.screen}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
