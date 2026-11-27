-- =====================================================================
--  CSDL: restaurant_booking — Website quản lý nhà hàng và đặt bàn trực tuyến
--  MySQL 8.0+, utf8mb4
--  Chạy: mysql -uroot -p < "Database dump/restaurant_booking_schema.sql"
--  (hoặc: cd backend && npm run seed — tạo bảng + dữ liệu mẫu có mật khẩu đã băm)
-- =====================================================================
CREATE DATABASE IF NOT EXISTS `restaurant_booking`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `restaurant_booking`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `reservation_items`;
DROP TABLE IF EXISTS `reservations`;
DROP TABLE IF EXISTS `service_slots`;
DROP TABLE IF EXISTS `dining_tables`;
DROP TABLE IF EXISTS `areas`;
DROP TABLE IF EXISTS `dishes`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `user_sessions`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Người dùng (khách hàng / nhân viên / quản trị)
CREATE TABLE `users` (
  `id`            INT NOT NULL AUTO_INCREMENT,
  `username`      VARCHAR(50)  NOT NULL,
  `email`         VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name`     VARCHAR(100) NOT NULL,
  `phone`         VARCHAR(20)  DEFAULT NULL,
  `role`          ENUM('customer','staff','admin') NOT NULL DEFAULT 'customer',
  `status`        ENUM('active','locked') NOT NULL DEFAULT 'active',
  `created_at`    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. Phiên đăng nhập: mỗi token JWT có một jti lưu ở đây; đăng xuất = xoá dòng
CREATE TABLE `user_sessions` (
  `jti`        CHAR(36) NOT NULL,
  `user_id`    INT NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME NOT NULL,
  PRIMARY KEY (`jti`),
  KEY `fk_sessions_user` (`user_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Danh mục món
CREATE TABLE `categories` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `sort_order`  INT NOT NULL DEFAULT 0,
  `created_at`  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. Món ăn
CREATE TABLE `dishes` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `category_id` INT NOT NULL,
  `name`        VARCHAR(150) NOT NULL,
  `description` TEXT,
  `price`       DECIMAL(12,0) NOT NULL,
  `image_url`   VARCHAR(500) DEFAULT NULL,
  `status`      ENUM('available','unavailable') NOT NULL DEFAULT 'available',
  `created_at`  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dishes_category` (`category_id`),
  KEY `idx_dishes_price` (`price`),
  CONSTRAINT `fk_dishes_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `chk_dishes_price` CHECK (`price` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 5. Khu vực (sảnh chính, sân vườn, phòng VIP...)
CREATE TABLE `areas` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_areas_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 6. Bàn ăn (sơ đồ bàn)
CREATE TABLE `dining_tables` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `code`       VARCHAR(20) NOT NULL,
  `area_id`    INT NOT NULL,
  `capacity`   INT NOT NULL,
  `status`     ENUM('active','suspended') NOT NULL DEFAULT 'active',
  `note`       VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tables_code` (`code`),
  KEY `idx_tables_area` (`area_id`),
  CONSTRAINT `fk_tables_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`),
  CONSTRAINT `chk_tables_capacity` CHECK (`capacity` BETWEEN 1 AND 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 7. Khung phục vụ theo ngày
CREATE TABLE `service_slots` (
  `id`           INT NOT NULL AUTO_INCREMENT,
  `service_date` DATE NOT NULL,
  `start_time`   TIME NOT NULL,
  `end_time`     TIME NOT NULL,
  `label`        VARCHAR(50) DEFAULT NULL,
  `is_active`    TINYINT(1) NOT NULL DEFAULT 1,
  `created_at`   TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_slot_date_start` (`service_date`,`start_time`),
  CONSTRAINT `chk_slot_time` CHECK (`end_time` > `start_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 8. Phiếu đặt bàn
--    Cột sinh active_lock = "table-slot" khi phiếu còn hiệu lực, NULL khi đã huỷ.
--    UNIQUE trên cột này đảm bảo một bàn chỉ có 1 phiếu hiệu lực trong 1 khung giờ,
--    còn phiếu đã huỷ (NULL) không chặn -> bàn được mở lại đúng ngày & khung giờ đó.
CREATE TABLE `reservations` (
  `id`             INT NOT NULL AUTO_INCREMENT,
  `code`           VARCHAR(20) NOT NULL,
  `customer_id`    INT NOT NULL,
  `table_id`       INT NOT NULL,
  `slot_id`        INT NOT NULL,
  `guest_count`    INT NOT NULL,
  `contact_name`   VARCHAR(100) NOT NULL,
  `contact_phone`  VARCHAR(20)  NOT NULL,
  `contact_email`  VARCHAR(120) DEFAULT NULL,
  `note`           VARCHAR(500) DEFAULT NULL,
  `status`         ENUM('booked','arrived','completed','no_show','cancelled') NOT NULL DEFAULT 'booked',
  `total_amount`   DECIMAL(14,0) NOT NULL DEFAULT 0,
  `cancel_reason`  VARCHAR(255) DEFAULT NULL,
  `cancelled_by`   INT DEFAULT NULL,
  `cancelled_at`   DATETIME DEFAULT NULL,
  `handled_by`     INT DEFAULT NULL,
  `created_at`     TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `active_lock`    VARCHAR(30) GENERATED ALWAYS AS (
                     CASE WHEN `status` <> 'cancelled' THEN CONCAT(`table_id`,'-',`slot_id`) ELSE NULL END
                   ) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reservations_code` (`code`),
  UNIQUE KEY `uq_reservations_active_lock` (`active_lock`),
  KEY `idx_res_customer` (`customer_id`),
  KEY `idx_res_slot` (`slot_id`),
  KEY `idx_res_table` (`table_id`),
  KEY `idx_res_status` (`status`),
  CONSTRAINT `fk_res_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_res_table` FOREIGN KEY (`table_id`) REFERENCES `dining_tables` (`id`),
  CONSTRAINT `fk_res_slot` FOREIGN KEY (`slot_id`) REFERENCES `service_slots` (`id`),
  CONSTRAINT `fk_res_cancelled_by` FOREIGN KEY (`cancelled_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_res_handled_by` FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_res_guest` CHECK (`guest_count` >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 9. Món đặt trước trong phiếu — lưu đơn giá tại thời điểm đặt (snapshot)
CREATE TABLE `reservation_items` (
  `id`             INT NOT NULL AUTO_INCREMENT,
  `reservation_id` INT NOT NULL,
  `dish_id`        INT NOT NULL,
  `dish_name`      VARCHAR(150) NOT NULL,
  `unit_price`     DECIMAL(12,0) NOT NULL,
  `quantity`       INT NOT NULL,
  `subtotal`       DECIMAL(14,0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_items_res` (`reservation_id`),
  KEY `idx_items_dish` (`dish_id`),
  CONSTRAINT `fk_items_res` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_items_dish` FOREIGN KEY (`dish_id`) REFERENCES `dishes` (`id`),
  CONSTRAINT `chk_items_qty` CHECK (`quantity` BETWEEN 1 AND 99)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
