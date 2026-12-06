export type AppView =
  | 'movies'
  | 'movie-details'
  | 'showtimes'
  | 'seat-selection'
  | 'checkout'
  | 'confirmation'
  | 'booking-history'
  | 'admin-login'
  | 'admin-dashboard';

export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface AuthSession {
  role: UserRole;
  email: string;
  displayName: string;
  /** Placeholder bearer token shape ready for Java backend JWT/session verification */
  token: string;
  authenticatedAt: string;
}

export type SeatSectionTier = 'Premium Recliner' | 'Standard Executive' | 'Economy Classic';

export type BookingStatus = 'Confirmed' | 'Cancelled';

export interface SeatRowConfig {
  label: string;
  booked: string[];
}

export interface SeatSectionConfig {
  name: SeatSectionTier;
  price: number;
  rows: SeatRowConfig[];
}

export interface SelectedSeat {
  id: string;
  price: number;
  section: SeatSectionTier;
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  duration: string;
  certification: string;
  language: string;
  director: string;
  cast: string[];
  releaseDate: string;
  synopsis: string;
  posterUrl: string;
  heroUrl?: string;
  formats: string[];
}

export interface ShowtimeSlot {
  id: string;
  time: string;
  format: string;
  screen: string;
}

export interface Theatre {
  id: string;
  name: string;
  area: string;
  amenities: string;
  showsByMovie: Record<string, ShowtimeSlot[]>;
}

export interface ShowContext {
  movieId: string;
  movieTitle: string;
  theatreId: string;
  theatreName: string;
  date: string;
  time: string;
  format: string;
  screen: string;
}

export interface SnackItem {
  id: string;
  name: string;
  detail: string;
  price: number;
}

export interface ConfirmedBooking {
  bookingId: string;
  createdAt: string;
  status: BookingStatus;
  show: ShowContext;
  seats: SelectedSeat[];
  snacks: { item: SnackItem; quantity: number }[];
  ticketSubtotal: number;
  snackSubtotal: number;
  convenienceFee: number;
  discount: number;
  promoCode?: string;
  total: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking';
}

export interface CreateReservationRequest {
  show: ShowContext;
  seats: string[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: ConfirmedBooking['paymentMethod'];
  snacks: { id: string; quantity: number }[];
  promoCode?: string;
}

/**
 * DTO shape designed to match a Java backend returning:
 * - char[][] seatMatrix (rows A-E x cols 1-10, where 'A' = Available, 'B' = Booked)
 * - ArrayList<ConfirmedBooking> ledger/history records
 */
export interface JavaSeatMatrixDto {
  showKey: string;
  rows: number;
  cols: number;
  grid: string[][];
}
