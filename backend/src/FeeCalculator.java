import java.util.List;

public class FeeCalculator {

    public int calculateSeatPrice(String seat) {
        if (seat == null) {
            throw new IllegalArgumentException("Seat must use a row and seat number, such as A3.");
        }

        String normalized = seat.trim().toUpperCase();
        if (normalized.length() < 2 || normalized.length() > 3) {
            throw new IllegalArgumentException("Seat must use a row and seat number, such as A3.");
        }

        char row = normalized.charAt(0);
        int seatNumber;
        try {
            seatNumber = Integer.parseInt(normalized.substring(1));
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Seat number must be between 1 and 10.", exception);
        }
        if (seatNumber < 1 || seatNumber > 10) {
            throw new IllegalArgumentException("Seat number must be between 1 and 10.");
        }

        if (row == 'A') {
            return 450;
        }
        if (row == 'B' || row == 'C') {
            return 300;
        }
        if (row == 'D' || row == 'E') {
            return 200;
        }

        throw new IllegalArgumentException("Seat row must be between A and E.");
    }

    public int calculateTotalAmount(List<String> selectedSeats) {
        if (selectedSeats == null) {
            throw new IllegalArgumentException("Selected seats cannot be null.");
        }

        int total = 0;
        for (String seat : selectedSeats) {
            total += calculateSeatPrice(seat);
        }
        return total;
    }
}
