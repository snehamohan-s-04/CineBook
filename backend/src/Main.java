import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;

public class Main {

    private static final String DEFAULT_SHOW_KEY =
            "dune-solaris__pvr-icon-palladium__Fri, 28 Nov__07:30 PM";
    private static final int MAX_REQUEST_BYTES = 1024 * 1024;
    private static final int CONVENIENCE_FEE_PER_TICKET = 30;
    private static final Map<String, Snack> SNACK_CATALOG = createSnackCatalog();
    private static final Map<String, Integer> PROMO_CODES = createPromoCodes();
    private static final ConcurrentHashMap<String, ShowState> SHOWS = new ConcurrentHashMap<>();

    public static void main(String[] args) throws IOException {
        String configuredPort = System.getenv("CINEBOOK_PORT");
        int port = configuredPort == null || configuredPort.trim().isEmpty()
                ? 8080
                : Integer.parseInt(configuredPort.trim());

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", Main::handleRequest);
        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        System.out.println("CineBook Java API listening on http://localhost:" + port);
    }

    private static void handleRequest(HttpExchange exchange) throws IOException {
        addCorsHeaders(exchange);
        try {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String path = exchange.getRequestURI().getPath();
            String method = exchange.getRequestMethod().toUpperCase();

            if ("GET".equals(method) && "/api/health".equals(path)) {
                sendJson(exchange, 200, mapOf("status", "ok"));
            } else if ("GET".equals(method) && "/api/seats".equals(path)) {
                handleGetSeats(exchange);
            } else if ("GET".equals(method) && "/api/reservations".equals(path)) {
                handleGetReservations(exchange);
            } else if ("POST".equals(method) && "/api/reservations".equals(path)) {
                handleCreateReservation(exchange);
            } else if ("DELETE".equals(method) && "/api/reservations".equals(path)) {
                SHOWS.clear();
                sendJson(exchange, 200, mapOf("message", "Reservation ledger reset."));
            } else if ("DELETE".equals(method) && path.startsWith("/api/reservations/")) {
                handleCancelReservation(exchange, path.substring("/api/reservations/".length()));
            } else {
                sendJson(exchange, 404, mapOf("error", "API endpoint not found."));
            }
        } catch (IllegalArgumentException exception) {
            sendJson(exchange, 400, mapOf("error", exception.getMessage()));
        } catch (IllegalStateException exception) {
            sendJson(exchange, 409, mapOf("error", exception.getMessage()));
        } catch (RuntimeException exception) {
            exception.printStackTrace();
            sendJson(exchange, 500, mapOf("error", "The server could not complete the request."));
        } finally {
            exchange.close();
        }
    }

    private static void handleGetSeats(HttpExchange exchange) throws IOException {
        String showKey = getQueryParameter(exchange, "showKey");
        if (showKey == null || showKey.trim().isEmpty()) {
            showKey = DEFAULT_SHOW_KEY;
        }
        ShowState state = getShowState(showKey);
        char[][] seats = state.seatManager.getSeats();
        List<List<String>> grid = new ArrayList<>();
        for (char[] row : seats) {
            List<String> rowValues = new ArrayList<>();
            for (char seat : row) {
                rowValues.add(Character.toString(seat));
            }
            grid.add(rowValues);
        }

        Map<String, Object> response = mapOf(
                "showKey", showKey,
                "rows", seats.length,
                "cols", seats[0].length,
                "grid", grid);
        sendJson(exchange, 200, response);
    }

    private static void handleGetReservations(HttpExchange exchange) throws IOException {
        List<Map<String, Object>> ledger = new ArrayList<>();
        for (ShowState state : SHOWS.values()) {
            for (Reservation reservation : state.reservationManager.getReservations()) {
                ledger.add(toBookingDto(reservation));
            }
        }
        Collections.sort(ledger, (left, right) ->
                String.valueOf(right.get("createdAt")).compareTo(String.valueOf(left.get("createdAt"))));
        sendJson(exchange, 200, ledger);
    }

    private static void handleCreateReservation(HttpExchange exchange) throws IOException {
        Map<String, Object> request = readJsonObject(exchange);
        Map<String, Object> show = requireObject(request, "show");
        Map<String, Object> normalizedShow = normalizeShow(show);
        String showKey = showKey(normalizedShow);
        String customerName = requireText(request, "customerName");
        String customerEmail = requireText(request, "customerEmail");
        String customerPhone = requireText(request, "customerPhone");
        String paymentMethod = requireText(request, "paymentMethod");
        if (!"UPI".equals(paymentMethod) && !"Card".equals(paymentMethod)
                && !"NetBanking".equals(paymentMethod)) {
            throw new IllegalArgumentException("Unsupported payment method.");
        }

        List<String> seatIds = requireStringList(request, "seats");
        if (seatIds.isEmpty()) {
            throw new IllegalArgumentException("At least one seat must be selected.");
        }

        List<Map<String, Object>> snacks = parseSnacks(request.get("snacks"));
        String promoCode = optionalText(request.get("promoCode"));
        int discount = 0;
        if (!promoCode.isEmpty()) {
            Integer promoDiscount = PROMO_CODES.get(promoCode.toUpperCase());
            if (promoDiscount == null) {
                throw new IllegalArgumentException("Promo code is not valid.");
            }
            promoCode = promoCode.toUpperCase();
            discount = promoDiscount;
        }

        ShowState state = getShowState(showKey);
        Reservation reservation = state.reservationManager.addReservation(customerName, seatIds);
        int ticketSubtotal = reservation.getTotalAmount();
        int snackSubtotal = 0;
        for (Map<String, Object> snack : snacks) {
            snackSubtotal += ((Number) snack.get("quantity")).intValue()
                    * ((Number) ((Map<?, ?>) snack.get("item")).get("price")).intValue();
        }
        int convenienceFee = seatIds.size() * CONVENIENCE_FEE_PER_TICKET;
        int total = Math.max(0, ticketSubtotal + snackSubtotal + convenienceFee - discount);

        List<Map<String, Object>> seatDetails = new ArrayList<>();
        FeeCalculator feeCalculator = new FeeCalculator();
        for (String seatId : reservation.getSelectedSeats()) {
            seatDetails.add(mapOf(
                    "id", seatId,
                    "price", feeCalculator.calculateSeatPrice(seatId),
                    "section", sectionForRow(seatId.charAt(0))));
        }

        reservation.setTotalAmount(total);
        Map<String, Object> metadata = mapOf(
                "createdAt", Instant.now().toString(),
                "show", normalizedShow,
                "seats", seatDetails,
                "snacks", snacks,
                "ticketSubtotal", ticketSubtotal,
                "snackSubtotal", snackSubtotal,
                "convenienceFee", convenienceFee,
                "discount", discount,
                "customerEmail", customerEmail,
                "customerPhone", customerPhone,
                "paymentMethod", paymentMethod);
        if (!promoCode.isEmpty()) {
            metadata.put("promoCode", promoCode);
        }
        reservation.setMetadata(metadata);

        sendJson(exchange, 201, toBookingDto(reservation));
    }

    private static void handleCancelReservation(HttpExchange exchange, String bookingId)
            throws IOException {
        if (bookingId.isEmpty() || bookingId.contains("/")) {
            throw new IllegalArgumentException("Booking ID is required.");
        }

        for (ShowState state : SHOWS.values()) {
            for (Reservation reservation : state.reservationManager.getReservations()) {
                if (bookingId.equals(reservation.getBookingId())) {
                    if (!state.reservationManager.cancelReservation(bookingId)) {
                        sendJson(exchange, 409, mapOf("error", "Reservation is already cancelled."));
                        return;
                    }
                    sendCancelledReservation(exchange, reservation);
                    return;
                }
            }
        }
        sendJson(exchange, 404, mapOf("error", "Reservation not found."));
    }

    private static void sendCancelledReservation(HttpExchange exchange, Reservation reservation)
            throws IOException {
        sendJson(exchange, 200, toBookingDto(reservation));
    }

    private static Map<String, Object> toBookingDto(Reservation reservation) {
        Map<String, Object> metadata = reservation.getMetadata();
        Map<String, Object> booking = mapOf(
                "bookingId", reservation.getBookingId(),
                "createdAt", metadata.getOrDefault("createdAt", ""),
                "status", "CANCELLED".equals(reservation.getBookingStatus()) ? "Cancelled" : "Confirmed",
                "show", metadata.getOrDefault("show", Collections.emptyMap()),
                "seats", metadata.getOrDefault("seats", Collections.emptyList()),
                "snacks", metadata.getOrDefault("snacks", Collections.emptyList()),
                "ticketSubtotal", metadata.getOrDefault("ticketSubtotal", reservation.getTotalAmount()),
                "snackSubtotal", metadata.getOrDefault("snackSubtotal", 0),
                "convenienceFee", metadata.getOrDefault("convenienceFee", 0),
                "discount", metadata.getOrDefault("discount", 0),
                "total", reservation.getTotalAmount(),
                "customerName", reservation.getCustomerName(),
                "customerEmail", metadata.getOrDefault("customerEmail", ""),
                "customerPhone", metadata.getOrDefault("customerPhone", ""),
                "paymentMethod", metadata.getOrDefault("paymentMethod", "UPI"));
        if (metadata.containsKey("promoCode")) {
            booking.put("promoCode", metadata.get("promoCode"));
        }
        return booking;
    }

    private static List<Map<String, Object>> parseSnacks(Object value) {
        List<Map<String, Object>> selectedSnacks = new ArrayList<>();
        if (value == null) {
            return selectedSnacks;
        }
        if (!(value instanceof List<?>)) {
            throw new IllegalArgumentException("Snacks must be an array.");
        }
        for (Object entry : (List<?>) value) {
            if (!(entry instanceof Map<?, ?>)) {
                throw new IllegalArgumentException("Each snack selection must be an object.");
            }
            Map<?, ?> selection = (Map<?, ?>) entry;
            String id = requireText(selection.get("id"), "snack id");
            Object quantityValue = selection.get("quantity");
            if (!(quantityValue instanceof Number)) {
                throw new IllegalArgumentException("Snack quantity must be a number.");
            }
            int quantity = ((Number) quantityValue).intValue();
            if (quantity < 1 || quantity > 8) {
                throw new IllegalArgumentException("Snack quantity must be between 1 and 8.");
            }
            Snack snack = SNACK_CATALOG.get(id);
            if (snack == null) {
                throw new IllegalArgumentException("Unknown snack: " + id);
            }
            Map<String, Object> item = mapOf(
                    "id", snack.id,
                    "name", snack.name,
                    "detail", snack.detail,
                    "price", snack.price);
            selectedSnacks.add(mapOf("item", item, "quantity", quantity));
        }
        return selectedSnacks;
    }

    private static Map<String, Object> normalizeShow(Map<String, Object> show) {
        return mapOf(
                "movieId", requireText(show, "movieId"),
                "movieTitle", requireText(show, "movieTitle"),
                "theatreId", requireText(show, "theatreId"),
                "theatreName", requireText(show, "theatreName"),
                "date", requireText(show, "date"),
                "time", requireText(show, "time"),
                "format", requireText(show, "format"),
                "screen", requireText(show, "screen"));
    }

    private static String showKey(Map<String, Object> show) {
        return show.get("movieId") + "__" + show.get("theatreId") + "__"
                + show.get("date") + "__" + show.get("time");
    }

    private static ShowState getShowState(String showKey) {
        return SHOWS.computeIfAbsent(showKey, key -> new ShowState());
    }

    private static String sectionForRow(char row) {
        if (row == 'A') {
            return "Premium Recliner";
        }
        if (row == 'B' || row == 'C') {
            return "Standard Executive";
        }
        return "Economy Classic";
    }

    private static String getQueryParameter(HttpExchange exchange, String key) throws IOException {
        String query = exchange.getRequestURI().getRawQuery();
        if (query == null || query.isEmpty()) {
            return null;
        }
        for (String pair : query.split("&")) {
            int separator = pair.indexOf('=');
            String name = separator < 0 ? pair : pair.substring(0, separator);
            if (key.equals(URLDecoder.decode(name, "UTF-8"))) {
                return URLDecoder.decode(separator < 0 ? "" : pair.substring(separator + 1), "UTF-8");
            }
        }
        return null;
    }

    private static Map<String, Object> readJsonObject(HttpExchange exchange) throws IOException {
        byte[] body = readRequestBody(exchange.getRequestBody());
        Object parsed = new JsonParser(new String(body, StandardCharsets.UTF_8)).parse();
        if (!(parsed instanceof Map<?, ?>)) {
            throw new IllegalArgumentException("Request body must be a JSON object.");
        }
        Map<?, ?> raw = (Map<?, ?>) parsed;
        Map<String, Object> result = new LinkedHashMap<>();
        for (Map.Entry<?, ?> entry : raw.entrySet()) {
            if (!(entry.getKey() instanceof String)) {
                throw new IllegalArgumentException("JSON object keys must be strings.");
            }
            result.put((String) entry.getKey(), entry.getValue());
        }
        return result;
    }

    private static byte[] readRequestBody(InputStream input) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[4096];
        int total = 0;
        int read;
        while ((read = input.read(buffer)) != -1) {
            total += read;
            if (total > MAX_REQUEST_BYTES) {
                throw new IllegalArgumentException("Request body is too large.");
            }
            output.write(buffer, 0, read);
        }
        return output.toByteArray();
    }

    private static Map<String, Object> requireObject(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (!(value instanceof Map<?, ?>)) {
            throw new IllegalArgumentException("Field '" + key + "' must be an object.");
        }
        Map<?, ?> raw = (Map<?, ?>) value;
        Map<String, Object> result = new LinkedHashMap<>();
        for (Map.Entry<?, ?> entry : raw.entrySet()) {
            if (entry.getKey() instanceof String) {
                result.put((String) entry.getKey(), entry.getValue());
            }
        }
        return result;
    }

    private static List<String> requireStringList(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (!(value instanceof List<?>)) {
            throw new IllegalArgumentException("Field '" + key + "' must be an array.");
        }
        List<String> result = new ArrayList<>();
        for (Object item : (List<?>) value) {
            if (!(item instanceof String)) {
                throw new IllegalArgumentException("Field '" + key + "' must contain strings.");
            }
            result.add((String) item);
        }
        return result;
    }

    private static String requireText(Map<String, Object> source, String key) {
        return requireText(source.get(key), key);
    }

    private static String requireText(Object value, String fieldName) {
        if (!(value instanceof String) || ((String) value).trim().isEmpty()) {
            throw new IllegalArgumentException("Field '" + fieldName + "' is required.");
        }
        return ((String) value).trim();
    }

    private static String optionalText(Object value) {
        return value instanceof String ? ((String) value).trim() : "";
    }

    private static Map<String, Object> mapOf(Object... values) {
        Map<String, Object> result = new LinkedHashMap<>();
        for (int index = 0; index < values.length; index += 2) {
            result.put((String) values[index], values[index + 1]);
        }
        return result;
    }

    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    private static void sendJson(HttpExchange exchange, int status, Object body) throws IOException {
        byte[] response = toJson(body).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, response.length);
        try (OutputStream output = exchange.getResponseBody()) {
            output.write(response);
        }
    }

    private static String toJson(Object value) {
        StringBuilder json = new StringBuilder();
        appendJson(json, value);
        return json.toString();
    }

    private static void appendJson(StringBuilder json, Object value) {
        if (value == null) {
            json.append("null");
        } else if (value instanceof String || value instanceof Character) {
            appendJsonString(json, String.valueOf(value));
        } else if (value instanceof Number || value instanceof Boolean) {
            json.append(value);
        } else if (value instanceof Map<?, ?>) {
            json.append('{');
            boolean first = true;
            for (Map.Entry<?, ?> entry : ((Map<?, ?>) value).entrySet()) {
                if (!first) {
                    json.append(',');
                }
                first = false;
                appendJsonString(json, String.valueOf(entry.getKey()));
                json.append(':');
                appendJson(json, entry.getValue());
            }
            json.append('}');
        } else if (value instanceof Iterable<?>) {
            json.append('[');
            boolean first = true;
            for (Object item : (Iterable<?>) value) {
                if (!first) {
                    json.append(',');
                }
                first = false;
                appendJson(json, item);
            }
            json.append(']');
        } else {
            appendJsonString(json, String.valueOf(value));
        }
    }

    private static void appendJsonString(StringBuilder json, String value) {
        json.append('"');
        for (int index = 0; index < value.length(); index++) {
            char character = value.charAt(index);
            switch (character) {
                case '"':
                    json.append("\\\"");
                    break;
                case '\\':
                    json.append("\\\\");
                    break;
                case '\b':
                    json.append("\\b");
                    break;
                case '\f':
                    json.append("\\f");
                    break;
                case '\n':
                    json.append("\\n");
                    break;
                case '\r':
                    json.append("\\r");
                    break;
                case '\t':
                    json.append("\\t");
                    break;
                default:
                    if (character < 0x20) {
                        json.append(String.format("\\u%04x", (int) character));
                    } else {
                        json.append(character);
                    }
            }
        }
        json.append('"');
    }

    private static Map<String, Snack> createSnackCatalog() {
        Map<String, Snack> snacks = new LinkedHashMap<>();
        snacks.put("caramel-popcorn", new Snack(
                "caramel-popcorn", "Salted Caramel Popcorn", "Large Tub · 180g", 280));
        snacks.put("cheese-nachos", new Snack(
                "cheese-nachos", "Loaded Tortilla Nachos", "Warm Cheddar & Jalapeño Salsa", 240));
        snacks.put("cold-brew", new Snack(
                "cold-brew", "Iced Estate Cold Brew", "350ml · Zero Sugar", 190));
        snacks.put("butter-combo", new Snack(
                "butter-combo", "Classic Butter & Cola Combo", "Medium Tub + 450ml Beverage", 340));
        return snacks;
    }

    private static Map<String, Integer> createPromoCodes() {
        Map<String, Integer> codes = new LinkedHashMap<>();
        codes.put("CINE50", 50);
        codes.put("IMAX100", 100);
        return codes;
    }

    private static final class ShowState {
        private final SeatManager seatManager = new SeatManager();
        private final ReservationManager reservationManager = new ReservationManager(seatManager);
    }

    private static final class Snack {
        private final String id;
        private final String name;
        private final String detail;
        private final int price;

        private Snack(String id, String name, String detail, int price) {
            this.id = id;
            this.name = name;
            this.detail = detail;
            this.price = price;
        }
    }

    private static final class JsonParser {
        private final String input;
        private int index;

        private JsonParser(String input) {
            this.input = input;
        }

        private Object parse() {
            Object value = readValue();
            skipWhitespace();
            if (index != input.length()) {
                throw invalidJson();
            }
            return value;
        }

        private Object readValue() {
            skipWhitespace();
            if (index >= input.length()) {
                throw invalidJson();
            }
            char next = input.charAt(index);
            if (next == '{') {
                return readObject();
            }
            if (next == '[') {
                return readArray();
            }
            if (next == '"') {
                return readString();
            }
            if (next == 't') {
                readLiteral("true");
                return Boolean.TRUE;
            }
            if (next == 'f') {
                readLiteral("false");
                return Boolean.FALSE;
            }
            if (next == 'n') {
                readLiteral("null");
                return null;
            }
            if (next == '-' || Character.isDigit(next)) {
                return readNumber();
            }
            throw invalidJson();
        }

        private Map<String, Object> readObject() {
            expect('{');
            Map<String, Object> object = new LinkedHashMap<>();
            skipWhitespace();
            if (consume('}')) {
                return object;
            }
            while (true) {
                skipWhitespace();
                if (index >= input.length() || input.charAt(index) != '"') {
                    throw invalidJson();
                }
                String key = readString();
                skipWhitespace();
                expect(':');
                object.put(key, readValue());
                skipWhitespace();
                if (consume('}')) {
                    return object;
                }
                expect(',');
            }
        }

        private List<Object> readArray() {
            expect('[');
            List<Object> array = new ArrayList<>();
            skipWhitespace();
            if (consume(']')) {
                return array;
            }
            while (true) {
                array.add(readValue());
                skipWhitespace();
                if (consume(']')) {
                    return array;
                }
                expect(',');
            }
        }

        private String readString() {
            expect('"');
            StringBuilder value = new StringBuilder();
            while (index < input.length()) {
                char character = input.charAt(index++);
                if (character == '"') {
                    return value.toString();
                }
                if (character != '\\') {
                    if (character < 0x20) {
                        throw invalidJson();
                    }
                    value.append(character);
                    continue;
                }
                if (index >= input.length()) {
                    throw invalidJson();
                }
                char escaped = input.charAt(index++);
                switch (escaped) {
                    case '"':
                    case '\\':
                    case '/':
                        value.append(escaped);
                        break;
                    case 'b':
                        value.append('\b');
                        break;
                    case 'f':
                        value.append('\f');
                        break;
                    case 'n':
                        value.append('\n');
                        break;
                    case 'r':
                        value.append('\r');
                        break;
                    case 't':
                        value.append('\t');
                        break;
                    case 'u':
                        value.append(readUnicodeEscape());
                        break;
                    default:
                        throw invalidJson();
                }
            }
            throw invalidJson();
        }

        private char readUnicodeEscape() {
            if (index + 4 > input.length()) {
                throw invalidJson();
            }
            try {
                char value = (char) Integer.parseInt(input.substring(index, index + 4), 16);
                index += 4;
                return value;
            } catch (NumberFormatException exception) {
                throw invalidJson();
            }
        }

        private Number readNumber() {
            int start = index;
            if (consume('-') && index >= input.length()) {
                throw invalidJson();
            }
            if (consume('0')) {
                if (index < input.length() && Character.isDigit(input.charAt(index))) {
                    throw invalidJson();
                }
            } else {
                readDigits();
            }
            boolean decimal = false;
            if (consume('.')) {
                decimal = true;
                readDigits();
            }
            if (consume('e') || consume('E')) {
                decimal = true;
                if (!consume('+')) {
                    consume('-');
                }
                readDigits();
            }
            String token = input.substring(start, index);
            try {
                return decimal ? Double.valueOf(token) : Long.valueOf(token);
            } catch (NumberFormatException exception) {
                throw invalidJson();
            }
        }

        private void readDigits() {
            int start = index;
            while (index < input.length() && Character.isDigit(input.charAt(index))) {
                index++;
            }
            if (start == index) {
                throw invalidJson();
            }
        }

        private void readLiteral(String literal) {
            if (!input.regionMatches(index, literal, 0, literal.length())) {
                throw invalidJson();
            }
            index += literal.length();
        }

        private void expect(char expected) {
            skipWhitespace();
            if (index >= input.length() || input.charAt(index) != expected) {
                throw invalidJson();
            }
            index++;
        }

        private boolean consume(char expected) {
            if (index < input.length() && input.charAt(index) == expected) {
                index++;
                return true;
            }
            return false;
        }

        private void skipWhitespace() {
            while (index < input.length() && Character.isWhitespace(input.charAt(index))) {
                index++;
            }
        }

        private IllegalArgumentException invalidJson() {
            return new IllegalArgumentException("Request body contains invalid JSON.");
        }
    }
}
