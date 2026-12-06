import { Ticket } from 'lucide-react';
import { AppView } from '../types/cinema';

interface TopNavBarProps {
  activeView: AppView;
  activeHomeSection?: 'home' | 'movies';
  onNavigate: (view: AppView) => void;
  onNavigateMoviesSection?: (section: 'home' | 'movies') => void;
  onQuickBook: () => void;
}

export function TopNavBar({
  activeView,
  activeHomeSection = 'home',
  onNavigate,
  onNavigateMoviesSection,
  onQuickBook,
}: TopNavBarProps) {
  const navItems: {
    id: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      isActive: activeView === 'movies' && activeHomeSection === 'home',
      onClick: () => {
        if (onNavigateMoviesSection) {
          onNavigateMoviesSection('home');
        } else {
          onNavigate('movies');
        }
      },
    },
    {
      id: 'movies',
      label: 'Movies',
      isActive:
        activeView === 'movie-details' ||
        (activeView === 'movies' && activeHomeSection === 'movies'),
      onClick: () => {
        if (onNavigateMoviesSection) {
          onNavigateMoviesSection('movies');
        } else {
          onNavigate('movies');
        }
      },
    },
    {
      id: 'showtimes',
      label: 'Showtimes',
      isActive: activeView === 'showtimes',
      onClick: () => onNavigate('showtimes'),
    },
    {
      id: 'seat-selection',
      label: 'Seat Map',
      isActive: activeView === 'seat-selection',
      onClick: () => onNavigate('seat-selection'),
    },
    {
      id: 'booking-history',
      label: 'My Bookings',
      isActive: activeView === 'booking-history',
      onClick: () => onNavigate('booking-history'),
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            if (onNavigateMoviesSection) {
              onNavigateMoviesSection('home');
            } else {
              onNavigate('movies');
            }
          }}
          className="font-display text-xl font-bold tracking-tight text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          CineBook
        </button>

        {/* Zone 2: Customer Navigation Links */}
        <nav
          aria-label="Customer Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-on-surface-variant"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                item.isActive
                  ? 'text-on-surface border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onQuickBook}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded bg-primary text-on-primary hover:bg-coral-bright font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Ticket className="w-4 h-4" aria-hidden="true" />
            <span>Select Seats</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden border-t border-outline-variant px-4 py-1.5 flex items-center gap-4 overflow-x-auto"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`py-2 text-xs font-label font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              item.isActive ? 'text-coral-bright' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
