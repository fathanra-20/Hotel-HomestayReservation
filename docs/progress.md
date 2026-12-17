# Progress Checklist

| Item | Status | File |
| :--- | :--- | :--- |
| A. Fondasi backend (model, relasi, seeder, env example) | DILENGKAPI | `backend/app/Models/`, `backend/database/seeders/UserSeeder.php`, `backend/database/seeders/ReservationSeeder.php`, `backend/.env.example` |
| B. Auth dan role | DIBUAT | `backend/app/Http/Controllers/Api/AuthController.php`, `backend/app/Http/Middleware/RoleMiddleware.php`, `backend/bootstrap/app.php`, `backend/config/cors.php`, `backend/routes/api.php` |
| C. CRUD master pengelola | DIBUAT | `backend/app/Http/Controllers/Api/RoomTypeController.php`, `RoomController.php`, `FacilityController.php`, `backend/app/Http/Requests/` |
| D. Pencarian kamar tersedia | DIBUAT | `backend/app/Http/Controllers/Api/AvailabilityController.php`, `backend/app/Http/Requests/AvailableRoomsRequest.php` |
| E. Reservasi | DIBUAT | `backend/app/Http/Controllers/Api/ReservationController.php`, `backend/app/Http/Requests/StoreReservationRequest.php` |
| F. Pembayaran simulasi | DIBUAT | `backend/app/Services/PaymentGateway.php`, `SimulatedGateway.php`, `backend/app/Http/Controllers/Api/PaymentController.php`, `backend/config/services.php`, `backend/app/Providers/AppServiceProvider.php` |
| G. Riwayat dan status | DIBUAT | `backend/app/Models/ReservationStatusLog.php`, `backend/app/Http/Controllers/Api/ReservationController.php`, `AvailabilityController.php` |
| H. Sambungkan frontend (lapisan data) | DIBUAT | `frontend/pengelola/src/services/apiClient.js`, `frontend/pelanggan/src/services/api.ts`, `hotelService.ts`, `context/`, `components/ProtectedRoute.*` |
| I. Landing page dan layout | ADA | `frontend/pelanggan/src/pages/HomePage.tsx`, `components/Navbar.tsx`, `components/Footer.tsx` |
| J. Docker dan dokumentasi | DIBUAT | `Dockerfile`, `compose.yaml`, `docker/`, `docs/deployment.md`, `docs/testing.md`, `README.md` |
