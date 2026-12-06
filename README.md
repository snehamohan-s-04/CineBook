# CineBook

CineBook runs as two separate local processes: a Java HTTP API and a React/Vite frontend. Reservation and seat data is held in the Java server's memory and is cleared when that server stops.

## Requirements

- JDK 8 or later
- Node.js 20.19+ (or 22.12+) and npm

## Start the Java backend (PowerShell)

From the project root:

```powershell
Set-Location .\backend\src
javac -d ..\out .\Main.java .\SeatManager.java .\Reservation.java .\ReservationManager.java .\FeeCalculator.java
java -cp ..\out Main
```

The API listens on `http://localhost:8080`. Set `CINEBOOK_PORT` before starting `Main` to use a different port.

Available endpoints:

- `GET /api/health`
- `GET /api/seats?showKey=<show-key>`
- `GET /api/reservations`
- `POST /api/reservations`
- `DELETE /api/reservations/<booking-id>`
- `DELETE /api/reservations` (clears the in-memory ledger and seat layouts)

## Start the React frontend

Open a second PowerShell window at the project root:

```powershell
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`. Start the Java backend first; the frontend loads live seat availability and the reservation ledger from it. To change the API URL, set `VITE_CINEBOOK_API_URL` before running Vite; it defaults to `http://localhost:8080`.

The legacy peer-dependency flag is needed because the current Vite and esbuild version ranges in `package.json` conflict during npm's strict peer resolution.

Run the frontend type-check/build with:

```powershell
npm run lint
npm run build
```
