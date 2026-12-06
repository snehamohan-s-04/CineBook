
public class SeatManager {

    // 5 rows (A-E) and 10 seats in each row
    private char[][] seats = new char[5][10];

    // Initialize all seats as available
    public SeatManager() {
        for (int i = 0; i < 5; i++) {
            for (int j = 0; j < 10; j++) {
                seats[i][j] = 'A';
            }
        }
    }

    // Display the seat matrix
    public void displaySeats() {
        System.out.println("----- CINEBOOK SEAT LAYOUT -----");

        for (int i = 0; i < 5; i++) {
            System.out.print((char) ('A' + i) + "  ");

            for (int j = 0; j < 10; j++) {
                System.out.print(seats[i][j] + " ");
            }
            System.out.println();
        }
    }

    // Check whether a seat is available
    public boolean isAvailable(int row, int seat) {
        if (row < 0 || row >= 5 || seat < 0 || seat >= 10) {
            return false;
        }

        return seats[row][seat] == 'A';
    }

    // Reserve a seat
    public boolean reserveSeat(int row, int seat) {
        if (isAvailable(row, seat)) {
            seats[row][seat] = 'B';
            return true;
        }

        return false;
    }

    // Get the current seat matrix
    public char[][] getSeats() {
        return seats;
    }
}
