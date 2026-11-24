# CUTSPACE Backend API Documentation

## Base URL
`http://localhost:3000/api`

## Authentication
- `POST /auth/register` - Registrasi Customer
- `POST /auth/login` - Login (mendapatkan JWT Token)
- `GET /auth/me` - Get Profile (Butuh Token)

## Services (Layanan)
- `GET /services` - Lihat semua layanan
- `POST /services` - Tambah layanan (Admin)
- `PUT /services/:id` - Update layanan (Admin)
- `DELETE /services/:id` - Hapus layanan (Admin)

## Barbers
- `GET /barbers` - Lihat semua barber
- `POST /barbers` - Tambah barber (Admin)

## Bookings
- `POST /bookings` - Buat booking (Customer)
- `GET /bookings` - Lihat semua booking (Admin)
- `GET /bookings/my-bookings` - Riwayat booking (Customer)
- `PATCH /bookings/:id/status` - Ubah status booking (Admin)
- `GET /bookings/my-schedule` - Jadwal barber (Barber)
- `PATCH /bookings/:id/job-status` - Ubah status pengerjaan (Barber)
- `PATCH /bookings/:id/cancel` - Batalkan booking (Customer)

## Payments
- `POST /payments` - Catat pembayaran (Admin)
- `GET /payments` - Riwayat pembayaran (Admin)