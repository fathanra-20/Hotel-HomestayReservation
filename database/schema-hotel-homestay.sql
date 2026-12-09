-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 09, 2026 at 12:21 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `hotel_homestay_reservation`
--
CREATE DATABASE IF NOT EXISTS `hotel_homestay_reservation` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hotel_homestay_reservation`;

-- --------------------------------------------------------

--
-- Table structure for table `facilities`
--

CREATE TABLE `facilities` (
  `facility_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `facilities`
--

INSERT INTO `facilities` (`facility_id`, `name`, `icon`, `created_at`, `updated_at`) VALUES
(1, 'Private Pool', 'pool', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(2, 'Ocean View', 'ocean-view', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(3, 'Wi-Fi', 'wifi', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(4, 'Audio Ambient', 'audio', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(5, 'Espresso & Tea', 'coffee', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(6, 'Sarapan Artisanal', 'breakfast', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(7, 'Bathtub Marmer Travertine', 'bathtub', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(8, 'Butler Privat', 'butler', '2026-12-09 16:10:45', '2026-12-09 16:10:45'),
(9, 'Kolam Refleksi Privat', 'pool', '2026-12-09 16:10:45', '2026-12-09 16:10:45');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `payment_id` bigint(20) UNSIGNED NOT NULL,
  `payment_code` varchar(30) NOT NULL,
  `reservation_id` bigint(20) UNSIGNED NOT NULL,
  `method` varchar(50) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` enum('paid','pending','refunded') NOT NULL DEFAULT 'pending',
  `paid_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`payment_id`, `payment_code`, `reservation_id`, `method`, `amount`, `status`, `paid_at`, `created_at`, `updated_at`) VALUES
(1, 'PAY-TEST-001', 1, 'Transfer Bank', 2900000.00, 'pending', NULL, '2026-12-09 16:14:26', '2026-12-09 16:14:26');

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `reservation_id` bigint(20) UNSIGNED NOT NULL,
  `booking_code` varchar(30) NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `room_id` bigint(20) UNSIGNED NOT NULL,
  `check_in` date NOT NULL,
  `check_out` date NOT NULL,
  `total_nights` int(10) UNSIGNED NOT NULL,
  `guest_count` int(10) UNSIGNED NOT NULL,
  `price_per_night` decimal(12,2) NOT NULL,
  `total_price` decimal(12,2) NOT NULL,
  `status` enum('pending','confirmed','checked_in','completed','cancelled') NOT NULL DEFAULT 'pending',
  `payment_deadline` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `reservations`
--

INSERT INTO `reservations` (`reservation_id`, `booking_code`, `user_id`, `room_id`, `check_in`, `check_out`, `total_nights`, `guest_count`, `price_per_night`, `total_price`, `status`, `payment_deadline`, `created_at`, `updated_at`) VALUES
(1, 'BK-TEST-001', 3, 1, '2026-12-20', '2026-12-22', 2, 2, 1450000.00, 2900000.00, 'pending', '2026-12-19 23:59:59', '2026-12-09 16:13:44', '2026-12-09 16:13:44');

-- --------------------------------------------------------

--
-- Table structure for table `reservation_status_logs`
--

CREATE TABLE `reservation_status_logs` (
  `log_id` bigint(20) UNSIGNED NOT NULL,
  `reservation_id` bigint(20) UNSIGNED NOT NULL,
  `old_status` varchar(30) DEFAULT NULL,
  `new_status` varchar(30) NOT NULL,
  `changed_by` bigint(20) UNSIGNED DEFAULT NULL,
  `changed_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reservation_status_logs`
--

INSERT INTO `reservation_status_logs` (`log_id`, `reservation_id`, `old_status`, `new_status`, `changed_by`, `changed_at`) VALUES
(1, 1, NULL, 'pending', NULL, '2026-12-09 16:15:11');

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

CREATE TABLE `rooms` (
  `room_id` bigint(20) UNSIGNED NOT NULL,
  `room_type_id` bigint(20) UNSIGNED NOT NULL,
  `room_number` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `status` enum('Aktif','Maintenance') NOT NULL DEFAULT 'Aktif',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rooms`
--

INSERT INTO `rooms` (`room_id`, `room_type_id`, `room_number`, `name`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'HC-403', 'Rise Heritage Courtyard Suite', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(2, 1, 'HC-402', 'Rise Heritage Courtyard Suite', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(3, 1, 'HC-401', 'Rise Heritage Courtyard Suite', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(4, 2, 'RP-301', 'Rise Royal Overwater Pool Villa', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(5, 3, 'OH-202', 'Rise Deluxe Ocean Horizon Suite', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(6, 3, 'OH-201', 'Rise Deluxe Ocean Horizon Suite', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(7, 4, 'SV-101', 'Rise Executive Garden Villa & Sanctuary', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24'),
(8, 4, 'SV-102', 'Rise Executive Garden Villa & Sanctuary', 'Aktif', '2026-12-09 16:11:24', '2026-12-09 16:11:24');

-- --------------------------------------------------------

--
-- Table structure for table `room_types`
--

CREATE TABLE `room_types` (
  `room_type_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `capacity` int(10) UNSIGNED NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `room_types`
--

INSERT INTO `room_types` (`room_type_id`, `name`, `description`, `price`, `capacity`, `image`, `created_at`, `updated_at`) VALUES
(1, 'Deluxe Suite', 'Suasana intim dengan pelataran travertine klasik, rain shower marmer, seduhan teh herbal Nusantara, dan balkon tenang.', 1450000.00, 2, '/images/tipe-kamar/deluxe_suite.jpg', '2026-12-09 16:09:51', '2026-12-09 16:09:51'),
(2, 'Royal Penthouse', 'Puncak kemewahan Rise Sanctuary dengan infinity plunge pool privat melayang di atas laguna, akses lounge VIP, dan pelayan pribadi.', 3850000.00, 4, '/images/tipe-kamar/royal_penthouse.jpg', '2026-12-09 16:09:51', '2026-12-09 16:09:51'),
(3, 'Oceanfront Suite', 'Balkon tinggi membentang dengan pemandangan cakrawala laut lepas, jacuzzi privat, dan aroma diffuser cendana.', 1980000.00, 2, '/images/tipe-kamar/oceanfront_suite.jpg', '2026-12-09 16:09:51', '2026-12-09 16:09:51'),
(4, 'Private Villa', 'Villa taman tropis privat dengan kolam refleksi air hangat, paviliun terbuka, dan layanan butler pribadi 24 jam.', 2450000.00, 3, '/images/tipe-kamar/private_villa.jpg', '2026-12-09 16:09:51', '2026-12-09 16:09:51');

-- --------------------------------------------------------

--
-- Table structure for table `room_type_facilities`
--

CREATE TABLE `room_type_facilities` (
  `room_type_facility_id` bigint(20) UNSIGNED NOT NULL,
  `room_type_id` bigint(20) UNSIGNED NOT NULL,
  `facility_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_type_facilities`
--

INSERT INTO `room_type_facilities` (`room_type_facility_id`, `room_type_id`, `facility_id`) VALUES
(5, 1, 3),
(4, 1, 4),
(3, 1, 5),
(2, 1, 6),
(1, 1, 7),
(6, 2, 1),
(8, 2, 2),
(12, 2, 3),
(11, 2, 4),
(10, 2, 6),
(9, 2, 7),
(7, 2, 8),
(13, 3, 2),
(18, 3, 3),
(17, 3, 4),
(16, 3, 5),
(15, 3, 6),
(14, 3, 7),
(19, 4, 3),
(20, 4, 4),
(21, 4, 5),
(22, 4, 6),
(23, 4, 7),
(24, 4, 8),
(25, 4, 9);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('pengelola','pelanggan') NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `name`, `email`, `password`, `role`, `phone`, `created_at`, `updated_at`) VALUES
(1, 'Admin Hotel', 'admin@hotel.test', 'dummy_hash_admin', 'pengelola', '081234567801', '2026-12-09 15:53:22', '2026-12-09 15:58:08'),
(2, 'Resepsionis Hotel', 'resepsionis@hotel.test', 'dummy_hash_resepsionis', 'pengelola', '081234567802', '2026-12-09 15:53:22', '2026-12-09 15:58:08'),
(3, 'Pelanggan Satu', 'pelanggan1@hotel.test', 'dummy_hash_pelanggan1', 'pelanggan', '081234567803', '2026-12-09 15:53:22', '2026-12-09 18:09:55'),
(4, 'Pelanggan Dua', 'pelanggan2@hotel.test', 'dummy_hash_pelanggan2', 'pelanggan', '081234567804', '2026-12-09 15:53:22', '2026-12-09 18:09:55');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `facilities`
--
ALTER TABLE `facilities`
  ADD PRIMARY KEY (`facility_id`),
  ADD UNIQUE KEY `uq_facilities_name` (`name`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`payment_id`),
  ADD UNIQUE KEY `payment_code` (`payment_code`),
  ADD UNIQUE KEY `reservation_id` (`reservation_id`);

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`reservation_id`),
  ADD UNIQUE KEY `booking_code` (`booking_code`),
  ADD KEY `idx_reservations_room_dates` (`room_id`,`check_in`,`check_out`),
  ADD KEY `idx_reservations_user` (`user_id`);

--
-- Indexes for table `reservation_status_logs`
--
ALTER TABLE `reservation_status_logs`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `idx_status_logs_reservation` (`reservation_id`),
  ADD KEY `fk_logs_user` (`changed_by`);

--
-- Indexes for table `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`room_id`),
  ADD UNIQUE KEY `room_number` (`room_number`),
  ADD KEY `fk_rooms_room_type` (`room_type_id`);

--
-- Indexes for table `room_types`
--
ALTER TABLE `room_types`
  ADD PRIMARY KEY (`room_type_id`),
  ADD UNIQUE KEY `uq_room_types_name` (`name`);

--
-- Indexes for table `room_type_facilities`
--
ALTER TABLE `room_type_facilities`
  ADD PRIMARY KEY (`room_type_facility_id`),
  ADD UNIQUE KEY `uq_room_type_facility` (`room_type_id`,`facility_id`),
  ADD KEY `fk_rtf_facility` (`facility_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `facilities`
--
ALTER TABLE `facilities`
  MODIFY `facility_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `payment_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `reservation_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reservation_status_logs`
--
ALTER TABLE `reservation_status_logs`
  MODIFY `log_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `rooms`
--
ALTER TABLE `rooms`
  MODIFY `room_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `room_types`
--
ALTER TABLE `room_types`
  MODIFY `room_type_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `room_type_facilities`
--
ALTER TABLE `room_type_facilities`
  MODIFY `room_type_facility_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `fk_payments_reservation` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON UPDATE CASCADE;

--
-- Constraints for table `reservations`
--
ALTER TABLE `reservations`
  ADD CONSTRAINT `fk_reservations_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`room_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reservations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON UPDATE CASCADE;

--
-- Constraints for table `reservation_status_logs`
--
ALTER TABLE `reservation_status_logs`
  ADD CONSTRAINT `fk_logs_reservation` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_logs_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `rooms`
--
ALTER TABLE `rooms`
  ADD CONSTRAINT `fk_rooms_room_type` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON UPDATE CASCADE;

--
-- Constraints for table `room_type_facilities`
--
ALTER TABLE `room_type_facilities`
  ADD CONSTRAINT `fk_rtf_facility` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`facility_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rtf_room_type` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`room_type_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- =====================================================
-- CHECK CONSTRAINTS
-- =====================================================

ALTER TABLE `room_types`
  ADD CONSTRAINT `chk_room_types_price` CHECK (`price` >= 0),
  ADD CONSTRAINT `chk_room_types_capacity` CHECK (`capacity` > 0);

ALTER TABLE `reservations`
  ADD CONSTRAINT `chk_reservations_dates` CHECK (`check_out` > `check_in`),
  ADD CONSTRAINT `chk_reservations_nights` CHECK (`total_nights` > 0),
  ADD CONSTRAINT `chk_reservations_guests` CHECK (`guest_count` > 0),
  ADD CONSTRAINT `chk_reservations_prices` CHECK (`price_per_night` >= 0 AND `total_price` >= 0);

ALTER TABLE `payments`
  ADD CONSTRAINT `chk_payments_amount` CHECK (`amount` >= 0);

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
