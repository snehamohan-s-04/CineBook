import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicLong;

public class ReservationManager {

    private static final AtomicLong NEXT_BOOKING_ID = new AtomicLong(1);

    private final ArrayList<Reservation> reservations = new ArrayList<>();
    private final SeatManager seatManager;
    private final FeeCalculator feeCalculator;

    public ReservationManager() {
        this(new SeatManager());
    }

    public ReservationManager(SeatManager seatManager) {
        if (seatManager == null) {
            throw new IllegalArgumentException("SeatManager cannot be null.");
        }
        this.seatManager = seatManager;
        this.feeCalculator = new FeeCalculator();
    }

    public synchronized Reservation addReservation(String customerName, List<String> selectedSeats) {
        Reservation reservation = new Reservation();
        reservation.setCustomerName(customerName);
        reservation.setSelectedSeats(selectedSeats);
        return addReservation(reservation);
    }

    public synchronized Reservation addReservation(Reservation reservation) {
        if (reservation == null) {
            throw new IllegalArgumentException("Reservation cannot be null.");
        }
        if (reservation.getCustomerName() == null || reservation.getCustomerName().trim().isEmpty()) {
            throw new IllegalArgumentException("Customer name cannot be empty.");
        }

        ArrayList<String> seats = normalizeSeats(reservation.getSelectedSeats());
        if (seats.isEmpty()) {
            throw new IllegalArgumentException("At least one seat must be selected.");
        }

        ensureSeatsAvailable(seats);

        ArrayList<String> bookedSeats = new ArrayList<>();
        for (String seat : seats) {
            int row = seat.charAt(0) - 'A';
            int seatNumber = Integer.parseInt(seat.substring(1)) - 1;
            if (!seatManager.reserveSeat(row, seatNumber)) {
                releaseSeats(bookedSeats);
                throw new IllegalStateException("Seat " + seat + " is no longer available.");
            }
            bookedSeats.add(seat);
        }

        reservation.setBookingId("BKG-" + NEXT_BOOKING_ID.getAndIncrement());
        reservation.setSelectedSeats(seats);
        reservation.setTotalAmount(feeCalculator.calculateTotalAmount(seats));
        reservation.setBookingStatus("CONFIRMED");
        reservations.add(reservation);
        return reservation;
    }

    public synchronized boolean cancelReservation(String bookingId) {
        if (bookingId == null) {
            return false;
        }

        for (Reservation reservation : reservations) {
            if (bookingId.equals(reservation.getBookingId())
                    && "CONFIRMED".equals(reservation.getBookingStatus())) {
                releaseSeats(reservation.getSelectedSeats());
                reservation.setBookingStatus("CANCELLED");
                return true;
            }
        }
        return false;
    }

    public synchronized void displayReservationLedger() {
        System.out.println("----- CINEBOOK RESERVATION LEDGER -----");
        if (reservations.isEmpty()) {
            System.out.println("No reservations found.");
            return;
        }

        for (Reservation reservation : reservations) {
            System.out.println("Booking ID: " + reservation.getBookingId());
            System.out.println("Customer: " + reservation.getCustomerName());
            System.out.println("Seats: " + String.join(", ", reservation.getSelectedSeats()));
            System.out.println("Total: Rs. " + reservation.getTotalAmount());
            System.out.println("Status: " + reservation.getBookingStatus());
            System.out.println();
        }
    }

    public synchronized ArrayList<Reservation> getReservations() {
        return new ArrayList<>(reservations);
    }

    private ArrayList<String> normalizeSeats(List<String> selectedSeats) {
        if (selectedSeats == null) {
            throw new IllegalArgumentException("Selected seats cannot be null.");
        }

        ArrayList<String> normalizedSeats = new ArrayList<>();
        Set<String> uniqueSeats = new HashSet<>();
        for (String selectedSeat : selectedSeats) {
            String seat = normalizeSeat(selectedSeat);
            if (!uniqueSeats.add(seat)) {
                throw new IllegalArgumentException("Duplicate seat selected: " + seat);
            }
            normalizedSeats.add(seat);
        }
        return normalizedSeats;
    }

    private String normalizeSeat(String seat) {
        if (seat == null) {
            throw new IllegalArgumentException("Seat cannot be null.");
        }

        String normalized = seat.trim().toUpperCase();
        if (normalized.length() < 2 || normalized.length() > 3
                || normalized.charAt(0) < 'A' || normalized.charAt(0) > 'E') {
            throw new IllegalArgumentException("Seat must use a valid row and number, such as A3.");
        }

        int seatNumber;
        try {
            seatNumber = Integer.parseInt(normalized.substring(1));
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Seat number must be between 1 and 10.", exception);
        }
        if (seatNumber < 1 || seatNumber > 10) {
            throw new IllegalArgumentException("Seat number must be between 1 and 10.");
        }
        return normalized.charAt(0) + Integer.toString(seatNumber);
    }

    private void ensureSeatsAvailable(List<String> seats) {
        Set<String> alreadyReserved = new HashSet<>();
        for (Reservation reservation : reservations) {
            if ("CONFIRMED".equals(reservation.getBookingStatus())) {
                alreadyReserved.addAll(reservation.getSelectedSeats());
            }
        }

        for (String seat : seats) {
            if (alreadyReserved.contains(seat)) {
                throw new IllegalStateException("Seat " + seat + " is already reserved.");
            }

            int row = seat.charAt(0) - 'A';
            int seatNumber = Integer.parseInt(seat.substring(1)) - 1;
            if (!seatManager.isAvailable(row, seatNumber)) {
                throw new IllegalStateException("Seat " + seat + " is already booked.");
            }
        }
    }

    private void releaseSeats(List<String> seats) {
        char[][] seatLayout = seatManager.getSeats();
        for (String seat : seats) {
            int row = seat.charAt(0) - 'A';
            int seatNumber = Integer.parseInt(seat.substring(1)) - 1;
            if (seatLayout[row][seatNumber] == 'B') {
                seatLayout[row][seatNumber] = 'A';
            }
        }
    }
}
