import { getShowKey } from '../data/cinemaData';
import {
  ConfirmedBooking,
  CreateReservationRequest,
  JavaSeatMatrixDto,
  ShowContext,
} from '../types/cinema';

const API_BASE_URL = (
  import.meta.env.VITE_CINEBOOK_API_URL || 'http://localhost:8080'
).replace(/\/$/, '');
const DRAFT_KEY = 'cinebook_booking_draft_v2';
const CUSTOMER_BOOKING_IDS_KEY = 'cinebook_customer_booking_ids_v1';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The CineBook API returned an unreadable response (${response.status}).`);
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : `The CineBook API request failed (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export function fetchReservationLedger(): Promise<ConfirmedBooking[]> {
  return request<ConfirmedBooking[]>('/api/reservations');
}

export function fetchSeatLayout(show: ShowContext): Promise<JavaSeatMatrixDto> {
  const showKey = encodeURIComponent(getShowKey(show));
  return request<JavaSeatMatrixDto>(`/api/seats?showKey=${showKey}`);
}

export function createReservation(
  reservation: CreateReservationRequest,
): Promise<ConfirmedBooking> {
  return request<ConfirmedBooking>('/api/reservations', {
    method: 'POST',
    body: JSON.stringify(reservation),
  });
}

export function cancelReservation(bookingId: string): Promise<ConfirmedBooking> {
  return request<ConfirmedBooking>(`/api/reservations/${encodeURIComponent(bookingId)}`, {
    method: 'DELETE',
  });
}

export function resetReservationLedger(): Promise<void> {
  return request<void>('/api/reservations', { method: 'DELETE' });
}

export function getBookedSeatIds(layout: JavaSeatMatrixDto): string[] {
  return layout.grid.flatMap((row, rowIndex) =>
    row.flatMap((status, seatIndex) =>
      status === 'B'
        ? [`${String.fromCharCode(65 + rowIndex)}${seatIndex + 1}`]
        : [],
    ),
  );
}

function safeParse<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadCustomerBookingIds(): string[] {
  const ids = safeParse<unknown>(sessionStorage, CUSTOMER_BOOKING_IDS_KEY, []);
  return Array.isArray(ids) && ids.every((id) => typeof id === 'string') ? ids : [];
}

export function saveCustomerBookingIds(ids: string[]): void {
  try {
    sessionStorage.setItem(CUSTOMER_BOOKING_IDS_KEY, JSON.stringify(ids));
  } catch {
    // Keep booking history available for the current app session if storage is unavailable.
  }
}

export function saveDraftState(show: ShowContext, seatIds: string[]): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ show, seatIds }));
  } catch {
    // Draft persistence is optional; the backend remains the source of booked-seat data.
  }
}

export function loadDraftState(): { show?: ShowContext; seatIds?: string[] } | null {
  return safeParse<{ show?: ShowContext; seatIds?: string[] } | null>(
    localStorage,
    DRAFT_KEY,
    null,
  );
}
