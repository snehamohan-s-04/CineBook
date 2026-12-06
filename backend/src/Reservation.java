import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Reservation {

    private String bookingId;
    private String customerName;
    private ArrayList<String> selectedSeats;
    private int totalAmount;
    private String bookingStatus;
    private Map<String, Object> metadata;

    public Reservation() {
        this.selectedSeats = new ArrayList<>();
        this.bookingStatus = "CONFIRMED";
        this.metadata = new LinkedHashMap<>();
    }

    public Reservation(String bookingId, String customerName, List<String> selectedSeats,
            int totalAmount, String bookingStatus) {
        this.bookingId = bookingId;
        this.customerName = customerName;
        setSelectedSeats(selectedSeats);
        this.totalAmount = totalAmount;
        this.bookingStatus = bookingStatus;
        this.metadata = new LinkedHashMap<>();
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public ArrayList<String> getSelectedSeats() {
        return new ArrayList<>(selectedSeats);
    }

    public void setSelectedSeats(List<String> selectedSeats) {
        this.selectedSeats = selectedSeats == null
                ? new ArrayList<>()
                : new ArrayList<>(selectedSeats);
    }

    public int getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(int totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public Map<String, Object> getMetadata() {
        return new LinkedHashMap<>(metadata);
    }

    public void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata == null
                ? new LinkedHashMap<>()
                : new LinkedHashMap<>(metadata);
    }
}
