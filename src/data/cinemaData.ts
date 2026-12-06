import {
  ConfirmedBooking,
  Movie,
  SeatSectionConfig,
  ShowContext,
  SnackItem,
  Theatre,
} from '../types/cinema';

export const CONVENIENCE_FEE_PER_TICKET = 30;
export const SEATS_PER_ROW = 10;

export const SHOW_DATES = ['Fri, 28 Nov', 'Sat, 29 Nov', 'Sun, 30 Nov'] as const;

export const MOVIES: Movie[] = [
  {
    id: 'dune-solaris',
    title: 'Dune: Solaris',
    genre: 'Sci-Fi Epic',
    duration: '2h 38m',
    certification: 'UA 13+',
    language: 'English',
    director: 'Denis Vance',
    cast: ['Rohan Verma', 'Clara Lindqvist', 'Marcus Thorne', 'Elena Sato'],
    releaseDate: '21 Nov 2026',
    synopsis:
      'An orbital cartographer descends onto an eclipsed desert world to recover a silent relay before its twin suns ignite the basin.',
    posterUrl: '/src/assets/images/poster_dune_solaris_1796457748577.jpg',
    heroUrl: '/src/assets/images/hero_dune_solaris_1796458250589.jpg',
    formats: ['IMAX 2D', 'Dolby Atmos', '4DX 3D'],
  },
  {
    id: 'grand-meridian',
    title: 'The Grand Meridian',
    genre: 'Neo-Noir Thriller',
    duration: '2h 12m',
    certification: 'UA 16+',
    language: 'English',
    director: 'Nadia Kapoor',
    cast: ['Vikramaditya Rao', 'Hannah Sterling', 'Devika Nair'],
    releaseDate: '14 Nov 2026',
    synopsis:
      'Across one rain-drenched midnight shift, an archivist traces a ledger discrepancy through the city’s underground transit vaults.',
    posterUrl: '/src/assets/images/poster_grand_meridian_1796457749021.jpg',
    formats: ['Dolby Atmos', 'Laser 2D'],
  },
  {
    id: 'monsoon-nocturne',
    title: 'Monsoon Nocturne',
    genre: 'Drama',
    duration: '1h 56m',
    certification: 'U',
    language: 'Hindi',
    director: 'Arjun Sen',
    cast: ['Meera Deshmukh', 'Kabir Kulkarni', 'Zoya Merchant'],
    releaseDate: '28 Nov 2026',
    synopsis:
      'Two estranged conservatory musicians cross paths aboard an overnight coastal sleeper train as the first monsoon squall arrives.',
    posterUrl: '/src/assets/images/poster_monsoon_nocturne_1796457750287.jpg',
    formats: ['Laser 2D', 'Dolby Atmos'],
  },
  {
    id: 'clockwork-harbor',
    title: 'Clockwork Harbor',
    genre: 'Mystery',
    duration: '2h 04m',
    certification: 'UA 13+',
    language: 'English',
    director: 'Julian Mercer',
    cast: ['Thomas Graves', 'Ananya Bose', 'Arthur Pendelton'],
    releaseDate: '07 Nov 2026',
    synopsis:
      'When a coastal lighthouse mechanism stops mid-storm, an engineer uncovers a decades-old logbook buried beneath the breakwater.',
    posterUrl: '/src/assets/images/poster_clockwork_harbor_1796458251429.jpg',
    formats: ['IMAX 2D', 'Laser 2D'],
  },
];

export const THEATRES: Theatre[] = [
  {
    id: 'pvr-icon-palladium',
    name: 'PVR ICON: Phoenix Palladium',
    area: 'Lower Parel',
    amenities: 'Laser Projection · Recliner Lounge · In-Seat Service',
    showsByMovie: {
      'dune-solaris': [
        { id: 'pvr-ds-1', time: '04:15 PM', format: 'Dolby Atmos', screen: 'Audi 2' },
        { id: 'pvr-ds-2', time: '07:30 PM', format: 'IMAX 2D', screen: 'IMAX Screen 1' },
        { id: 'pvr-ds-3', time: '10:45 PM', format: 'IMAX 2D', screen: 'IMAX Screen 1' },
      ],
      'grand-meridian': [
        { id: 'pvr-gm-1', time: '05:00 PM', format: 'Dolby Atmos', screen: 'Audi 4' },
        { id: 'pvr-gm-2', time: '08:20 PM', format: 'Laser 2D', screen: 'Audi 3' },
      ],
      'monsoon-nocturne': [
        { id: 'pvr-mn-1', time: '03:40 PM', format: 'Laser 2D', screen: 'Audi 5' },
        { id: 'pvr-mn-2', time: '06:50 PM', format: 'Dolby Atmos', screen: 'Audi 4' },
      ],
      'clockwork-harbor': [
        { id: 'pvr-ch-1', time: '04:45 PM', format: 'IMAX 2D', screen: 'IMAX Screen 1' },
        { id: 'pvr-ch-2', time: '09:30 PM', format: 'Laser 2D', screen: 'Audi 2' },
      ],
    },
  },
  {
    id: 'inox-megaplex-inorbit',
    name: 'INOX Megaplex: Inorbit Mall',
    area: 'Malad West',
    amenities: 'IMAX Laser · Acoustic Isolation · Café Bar',
    showsByMovie: {
      'dune-solaris': [
        { id: 'inox-ds-1', time: '03:30 PM', format: 'IMAX 2D', screen: 'IMAX Laser' },
        { id: 'inox-ds-2', time: '06:45 PM', format: '4DX 3D', screen: '4DX Hall' },
        { id: 'inox-ds-3', time: '09:50 PM', format: 'Dolby Atmos', screen: 'Insignia 1' },
      ],
      'grand-meridian': [
        { id: 'inox-gm-1', time: '04:40 PM', format: 'Dolby Atmos', screen: 'Insignia 2' },
        { id: 'inox-gm-2', time: '09:15 PM', format: 'Dolby Atmos', screen: 'Insignia 2' },
      ],
      'monsoon-nocturne': [
        { id: 'inox-mn-1', time: '05:15 PM', format: 'Laser 2D', screen: 'Screen 6' },
        { id: 'inox-mn-2', time: '08:05 PM', format: 'Laser 2D', screen: 'Screen 6' },
      ],
      'clockwork-harbor': [
        { id: 'inox-ch-1', time: '06:00 PM', format: 'Laser 2D', screen: 'Screen 4' },
        { id: 'inox-ch-2', time: '08:50 PM', format: 'IMAX 2D', screen: 'IMAX Laser' },
      ],
    },
  },
  {
    id: 'cinepolis-viviana',
    name: 'Cinépolis: Viviana IMAX',
    area: 'Thane West',
    amenities: '4K Dual Laser · Plush Recliners · Express Pickup',
    showsByMovie: {
      'dune-solaris': [
        { id: 'cin-ds-1', time: '04:00 PM', format: 'IMAX 2D', screen: 'IMAX Audi' },
        { id: 'cin-ds-2', time: '08:00 PM', format: '4DX 3D', screen: '4DX Arena' },
      ],
      'grand-meridian': [
        { id: 'cin-gm-1', time: '06:10 PM', format: 'Laser 2D', screen: 'Screen 3' },
        { id: 'cin-gm-2', time: '10:15 PM', format: 'Dolby Atmos', screen: 'VIP Audi 1' },
      ],
      'monsoon-nocturne': [
        { id: 'cin-mn-1', time: '04:30 PM', format: 'Dolby Atmos', screen: 'VIP Audi 1' },
        { id: 'cin-mn-2', time: '07:45 PM', format: 'Laser 2D', screen: 'Screen 2' },
      ],
      'clockwork-harbor': [
        { id: 'cin-ch-1', time: '05:25 PM', format: 'IMAX 2D', screen: 'IMAX Audi' },
        { id: 'cin-ch-2', time: '09:05 PM', format: 'Laser 2D', screen: 'Screen 3' },
      ],
    },
  },
];

export const DEFAULT_SHOW_CONTEXT: ShowContext = {
  movieId: 'dune-solaris',
  movieTitle: 'Dune: Solaris',
  theatreId: 'pvr-icon-palladium',
  theatreName: 'PVR ICON: Phoenix Palladium',
  date: 'Fri, 28 Nov',
  time: '07:30 PM',
  format: 'IMAX 2D',
  screen: 'IMAX Screen 1',
};

export const BASE_SEAT_SECTIONS: SeatSectionConfig[] = [
  {
    name: 'Premium Recliner',
    price: 450,
    rows: [{ label: 'A', booked: ['A3', 'A4', 'A8'] }],
  },
  {
    name: 'Standard Executive',
    price: 300,
    rows: [
      { label: 'B', booked: ['B2', 'B5', 'B6'] },
      { label: 'C', booked: ['C1', 'C9', 'C10'] },
    ],
  },
  {
    name: 'Economy Classic',
    price: 200,
    rows: [
      { label: 'D', booked: ['D4', 'D5'] },
      { label: 'E', booked: ['E7', 'E8'] },
    ],
  },
];

export const SNACK_ADDONS: SnackItem[] = [
  {
    id: 'caramel-popcorn',
    name: 'Salted Caramel Popcorn',
    detail: 'Large Tub · 180g',
    price: 280,
  },
  {
    id: 'cheese-nachos',
    name: 'Loaded Tortilla Nachos',
    detail: 'Warm Cheddar & Jalapeño Salsa',
    price: 240,
  },
  {
    id: 'cold-brew',
    name: 'Iced Estate Cold Brew',
    detail: '350ml · Zero Sugar',
    price: 190,
  },
  {
    id: 'butter-combo',
    name: 'Classic Butter & Cola Combo',
    detail: 'Medium Tub + 450ml Beverage',
    price: 340,
  },
];

export const INITIAL_DEMO_BOOKINGS: ConfirmedBooking[] = [
  {
    bookingId: 'CB-84921A',
    createdAt: '2026-11-27T14:20:00.000Z',
    status: 'Confirmed',
    show: DEFAULT_SHOW_CONTEXT,
    seats: [
      { id: 'A3', price: 450, section: 'Premium Recliner' },
      { id: 'A4', price: 450, section: 'Premium Recliner' },
    ],
    snacks: [{ item: SNACK_ADDONS[0], quantity: 1 }],
    ticketSubtotal: 900,
    snackSubtotal: 280,
    convenienceFee: 60,
    discount: 0,
    total: 1240,
    customerName: 'Riya Deshpande',
    customerEmail: 'riya.d@example.com',
    customerPhone: '+91 98201 44120',
    paymentMethod: 'UPI',
  },
  {
    bookingId: 'CB-73104K',
    createdAt: '2026-11-27T17:05:00.000Z',
    status: 'Confirmed',
    show: DEFAULT_SHOW_CONTEXT,
    seats: [
      { id: 'B5', price: 300, section: 'Standard Executive' },
      { id: 'B6', price: 300, section: 'Standard Executive' },
    ],
    snacks: [],
    ticketSubtotal: 600,
    snackSubtotal: 0,
    convenienceFee: 60,
    discount: 50,
    promoCode: 'CINE50',
    total: 610,
    customerName: 'Karan Malhotra',
    customerEmail: 'karan.m@example.com',
    customerPhone: '+91 98192 77341',
    paymentMethod: 'Card',
  },
  {
    bookingId: 'CB-52019M',
    createdAt: '2026-11-27T19:40:00.000Z',
    status: 'Confirmed',
    show: {
      movieId: 'grand-meridian',
      movieTitle: 'The Grand Meridian',
      theatreId: 'inox-megaplex-inorbit',
      theatreName: 'INOX Megaplex: Inorbit Mall',
      date: 'Sat, 29 Nov',
      time: '09:15 PM',
      format: 'Dolby Atmos',
      screen: 'Insignia 2',
    },
    seats: [
      { id: 'D4', price: 200, section: 'Economy Classic' },
      { id: 'D5', price: 200, section: 'Economy Classic' },
      { id: 'D6', price: 200, section: 'Economy Classic' },
    ],
    snacks: [{ item: SNACK_ADDONS[1], quantity: 1 }],
    ticketSubtotal: 600,
    snackSubtotal: 240,
    convenienceFee: 90,
    discount: 0,
    total: 930,
    customerName: 'Neha Kulkarni',
    customerEmail: 'neha.k@example.com',
    customerPhone: '+91 97654 21098',
    paymentMethod: 'NetBanking',
  },
];

export function getShowKey(show: ShowContext): string {
  return `${show.movieId}__${show.theatreId}__${show.date}__${show.time}`;
}

export function getSectionsForShow(
  show: ShowContext,
  persistedBookingsByShow: Record<string, string[]>,
): SeatSectionConfig[] {
  const showKey = getShowKey(show);
  const bookedSeats = new Set(persistedBookingsByShow[showKey] ?? []);

  return BASE_SEAT_SECTIONS.map((section) => ({
    ...section,
    rows: section.rows.map((row) => {
      return {
        ...row,
        booked: Array.from(bookedSeats).filter((seatId) => seatId.startsWith(row.label)),
      };
    }),
  }));
}

export function getAvailableSeatCount(
  show: ShowContext,
  persistedBookingsByShow: Record<string, string[]>,
): number {
  const sections = getSectionsForShow(show, persistedBookingsByShow);
  let total = 0;
  let booked = 0;
  sections.forEach((sec) => {
    sec.rows.forEach((row) => {
      total += SEATS_PER_ROW;
      booked += row.booked.length;
    });
  });
  return Math.max(0, total - booked);
}
