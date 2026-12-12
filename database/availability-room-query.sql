-- =====================================================
-- HOTEL HOMESTAY RESERVATION
-- QUERY OPTIMASI KETERSEDIAAN KAMAR
-- =====================================================

-- Indeks yang digunakan:
-- idx_reservations_room_dates (room_id, check_in, check_out)

-- Parameter:
-- :check_in  = tanggal check-in yang dicari
-- :check_out = tanggal check-out yang dicari

-- Query kamar yang tersedia:
SELECT
    r.room_id,
    r.room_number,
    r.name,
    rt.name AS room_type,
    rt.price,
    rt.capacity
FROM rooms r
JOIN room_types rt
    ON rt.room_type_id = r.room_type_id
LEFT JOIN reservations res
    ON res.room_id = r.room_id
    AND res.status <> 'cancelled'
    AND res.check_in < :check_out
    AND res.check_out > :check_in
WHERE r.status = 'Aktif'
    AND res.reservation_id IS NULL;

-- Contoh pengujian menggunakan tanggal:
-- Check-in  : 2026-12-20
-- Check-out : 2026-12-22

EXPLAIN
SELECT
    r.room_id,
    r.room_number
FROM rooms r
LEFT JOIN reservations res FORCE INDEX (idx_reservations_room_dates)
    ON res.room_id = r.room_id
    AND res.status <> 'cancelled'
    AND res.check_in < '2026-12-22'
    AND res.check_out > '2026-12-20'
WHERE r.status = 'Aktif'
    AND res.reservation_id IS NULL;

-- Hasil pengujian:
-- Tabel rooms        : ALL, membaca 8 kamar.
-- Tabel reservations : ref.
-- Indeks digunakan  : idx_reservations_room_dates.
-- Extra              : Using where; Not exists.

-- Catatan:
-- Query ini mengecualikan kamar yang memiliki reservasi
-- aktif dengan rentang tanggal yang saling bertumpang tindih.
-- Reservasi berstatus cancelled tidak menghalangi pemesanan.
