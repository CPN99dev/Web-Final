-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: restaurant_booking
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `restaurant_booking`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `restaurant_booking` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `restaurant_booking`;

--
-- Table structure for table `areas`
--

DROP TABLE IF EXISTS `areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_areas_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areas`
--

LOCK TABLES `areas` WRITE;
/*!40000 ALTER TABLE `areas` DISABLE KEYS */;
INSERT INTO `areas` VALUES (1,'Sảnh chính','Tầng 1, gần quầy bar');
INSERT INTO `areas` VALUES (2,'Sân vườn','Ngoài trời, có mái che');
INSERT INTO `areas` VALUES (3,'Phòng VIP','Phòng riêng, có điều hoà và karaoke');
INSERT INTO `areas` VALUES (4,'Tầng 2','Không gian yên tĩnh, view phố');
/*!40000 ALTER TABLE `areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Khai vị','Món nhẹ mở đầu bữa ăn',1,'2026-11-26 08:37:45');
INSERT INTO `categories` VALUES (2,'Món chính','Các món ăn chính đặc trưng',2,'2026-11-26 08:37:45');
INSERT INTO `categories` VALUES (3,'Lẩu','Lẩu dùng cho nhóm 2–6 người',3,'2026-11-26 08:37:45');
INSERT INTO `categories` VALUES (4,'Hải sản','Hải sản tươi chế biến theo yêu cầu',4,'2026-11-26 08:37:45');
INSERT INTO `categories` VALUES (5,'Tráng miệng','Món ngọt sau bữa ăn',5,'2026-11-26 08:37:45');
INSERT INTO `categories` VALUES (6,'Đồ uống','Nước ép, trà, cà phê',6,'2026-11-26 08:37:45');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dining_tables`
--

DROP TABLE IF EXISTS `dining_tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dining_tables` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) NOT NULL,
  `area_id` int NOT NULL,
  `capacity` int NOT NULL,
  `status` enum('active','suspended') NOT NULL DEFAULT 'active',
  `note` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tables_code` (`code`),
  KEY `idx_tables_area` (`area_id`),
  CONSTRAINT `fk_tables_area` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`),
  CONSTRAINT `chk_tables_capacity` CHECK ((`capacity` between 1 and 50))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dining_tables`
--

LOCK TABLES `dining_tables` WRITE;
/*!40000 ALTER TABLE `dining_tables` DISABLE KEYS */;
INSERT INTO `dining_tables` VALUES (1,'A01',1,2,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (2,'A02',1,2,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (3,'A03',1,4,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (4,'A04',1,4,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (5,'A05',1,6,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (6,'B01',2,4,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (7,'B02',2,4,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (8,'B03',2,8,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (9,'V01',3,10,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (10,'V02',3,12,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (11,'T01',4,2,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (12,'T02',4,4,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (13,'T03',4,6,'active',NULL,'2026-11-26 08:37:45');
INSERT INTO `dining_tables` VALUES (14,'T04',4,4,'suspended','Đang sửa ghế','2026-11-26 08:37:45');
/*!40000 ALTER TABLE `dining_tables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dishes`
--

DROP TABLE IF EXISTS `dishes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dishes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text,
  `price` decimal(12,0) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('available','unavailable') NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dishes_category` (`category_id`),
  KEY `idx_dishes_price` (`price`),
  CONSTRAINT `fk_dishes_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `chk_dishes_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dishes`
--

LOCK TABLES `dishes` WRITE;
/*!40000 ALTER TABLE `dishes` DISABLE KEYS */;
INSERT INTO `dishes` VALUES (1,1,'Gỏi cuốn tôm thịt','Bánh tráng cuốn tôm, thịt ba chỉ, bún, rau thơm, chấm tương đậu',65000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (2,1,'Chả giò hải sản','Chả giò giòn nhân tôm mực, ăn kèm rau sống',85000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (3,1,'Nộm ngó sen tôm thịt','Ngó sen giòn trộn chua ngọt, tôm, thịt, lạc rang',95000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (4,1,'Súp cua trứng bắc thảo','Súp sánh mịn với thịt cua và trứng bắc thảo',75000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (5,2,'Bò lúc lắc khoai tây','Thăn bò Úc xào lửa lớn, khoai tây chiên',189000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (6,2,'Gà nướng mật ong','Nửa con gà ta nướng mật ong lá chanh',220000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (7,2,'Sườn non rim mắm','Sườn non rim nước mắm tỏi ớt',165000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (8,2,'Cơm chiên Dương Châu','Cơm chiên trứng, lạp xưởng, tôm, rau củ',95000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (9,2,'Cá kho tộ','Cá basa kho tộ đất kiểu Nam Bộ',145000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (10,3,'Lẩu Thái hải sản','Nước lẩu chua cay, tôm, mực, nghêu, nấm',450000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (11,3,'Lẩu gà lá é','Gà ta nấu lá é Phú Yên, kèm bún',390000,NULL,'unavailable','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (12,3,'Lẩu nấm chay','Nấm tổng hợp, đậu hũ, rau củ',320000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (13,4,'Tôm sú nướng muối ớt','Tôm sú loại 1 nướng than hoa (500g)',350000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (14,4,'Mực hấp gừng','Mực ống tươi hấp gừng hành',210000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (15,4,'Nghêu hấp sả','Nghêu Bến Tre hấp sả ớt',120000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (16,5,'Chè khúc bạch','Khúc bạch hạnh nhân, nhãn, vải',45000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (17,5,'Bánh flan caramel','Flan trứng sữa mềm mịn',35000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (18,5,'Kem dừa','Kem dừa trong trái dừa tươi',55000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (19,6,'Trà đào cam sả','Trà đào, cam vàng, sả tươi',49000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (20,6,'Nước ép dưa hấu','Ép tươi, không đường',45000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (21,6,'Cà phê sữa đá','Cà phê phin truyền thống',35000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `dishes` VALUES (22,6,'Bia Hà Nội','Chai 450ml',25000,NULL,'available','2026-11-26 08:37:45','2026-11-26 08:37:45');
/*!40000 ALTER TABLE `dishes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservation_items`
--

DROP TABLE IF EXISTS `reservation_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservation_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `dish_id` int NOT NULL,
  `dish_name` varchar(150) NOT NULL,
  `unit_price` decimal(12,0) NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` decimal(14,0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_items_res` (`reservation_id`),
  KEY `idx_items_dish` (`dish_id`),
  CONSTRAINT `fk_items_dish` FOREIGN KEY (`dish_id`) REFERENCES `dishes` (`id`),
  CONSTRAINT `fk_items_res` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_items_qty` CHECK ((`quantity` between 1 and 99))
) ENGINE=InnoDB AUTO_INCREMENT=180 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservation_items`
--

LOCK TABLES `reservation_items` WRITE;
/*!40000 ALTER TABLE `reservation_items` DISABLE KEYS */;
INSERT INTO `reservation_items` VALUES (1,1,10,'Lẩu Thái hải sản',450000,3,1350000);
INSERT INTO `reservation_items` VALUES (2,1,7,'Sườn non rim mắm',165000,3,495000);
INSERT INTO `reservation_items` VALUES (3,2,3,'Nộm ngó sen tôm thịt',95000,3,285000);
INSERT INTO `reservation_items` VALUES (4,2,17,'Bánh flan caramel',35000,3,105000);
INSERT INTO `reservation_items` VALUES (5,2,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (6,3,15,'Nghêu hấp sả',120000,2,240000);
INSERT INTO `reservation_items` VALUES (7,3,8,'Cơm chiên Dương Châu',95000,3,285000);
INSERT INTO `reservation_items` VALUES (8,5,14,'Mực hấp gừng',210000,1,210000);
INSERT INTO `reservation_items` VALUES (9,6,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (10,6,2,'Chả giò hải sản',85000,1,85000);
INSERT INTO `reservation_items` VALUES (11,8,6,'Gà nướng mật ong',220000,2,440000);
INSERT INTO `reservation_items` VALUES (12,8,10,'Lẩu Thái hải sản',450000,3,1350000);
INSERT INTO `reservation_items` VALUES (13,8,3,'Nộm ngó sen tôm thịt',95000,2,190000);
INSERT INTO `reservation_items` VALUES (14,9,6,'Gà nướng mật ong',220000,2,440000);
INSERT INTO `reservation_items` VALUES (15,9,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (16,10,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (17,10,6,'Gà nướng mật ong',220000,1,220000);
INSERT INTO `reservation_items` VALUES (18,10,20,'Nước ép dưa hấu',45000,2,90000);
INSERT INTO `reservation_items` VALUES (19,12,15,'Nghêu hấp sả',120000,1,120000);
INSERT INTO `reservation_items` VALUES (20,13,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (21,14,6,'Gà nướng mật ong',220000,1,220000);
INSERT INTO `reservation_items` VALUES (22,15,9,'Cá kho tộ',145000,1,145000);
INSERT INTO `reservation_items` VALUES (23,15,3,'Nộm ngó sen tôm thịt',95000,3,285000);
INSERT INTO `reservation_items` VALUES (24,15,13,'Tôm sú nướng muối ớt',350000,1,350000);
INSERT INTO `reservation_items` VALUES (25,16,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (26,17,2,'Chả giò hải sản',85000,1,85000);
INSERT INTO `reservation_items` VALUES (27,17,7,'Sườn non rim mắm',165000,3,495000);
INSERT INTO `reservation_items` VALUES (28,17,14,'Mực hấp gừng',210000,3,630000);
INSERT INTO `reservation_items` VALUES (29,18,6,'Gà nướng mật ong',220000,2,440000);
INSERT INTO `reservation_items` VALUES (30,18,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (31,19,21,'Cà phê sữa đá',35000,3,105000);
INSERT INTO `reservation_items` VALUES (32,19,7,'Sườn non rim mắm',165000,2,330000);
INSERT INTO `reservation_items` VALUES (33,21,16,'Chè khúc bạch',45000,2,90000);
INSERT INTO `reservation_items` VALUES (34,22,7,'Sườn non rim mắm',165000,2,330000);
INSERT INTO `reservation_items` VALUES (35,22,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (36,22,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (37,25,17,'Bánh flan caramel',35000,2,70000);
INSERT INTO `reservation_items` VALUES (38,25,22,'Bia Hà Nội',25000,2,50000);
INSERT INTO `reservation_items` VALUES (39,25,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (40,26,6,'Gà nướng mật ong',220000,2,440000);
INSERT INTO `reservation_items` VALUES (41,26,19,'Trà đào cam sả',49000,3,147000);
INSERT INTO `reservation_items` VALUES (42,26,7,'Sườn non rim mắm',165000,3,495000);
INSERT INTO `reservation_items` VALUES (43,27,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (44,27,16,'Chè khúc bạch',45000,3,135000);
INSERT INTO `reservation_items` VALUES (45,28,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (46,29,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (47,30,15,'Nghêu hấp sả',120000,1,120000);
INSERT INTO `reservation_items` VALUES (48,30,19,'Trà đào cam sả',49000,2,98000);
INSERT INTO `reservation_items` VALUES (49,32,3,'Nộm ngó sen tôm thịt',95000,1,95000);
INSERT INTO `reservation_items` VALUES (50,32,2,'Chả giò hải sản',85000,1,85000);
INSERT INTO `reservation_items` VALUES (51,33,1,'Gỏi cuốn tôm thịt',65000,2,130000);
INSERT INTO `reservation_items` VALUES (52,34,16,'Chè khúc bạch',45000,3,135000);
INSERT INTO `reservation_items` VALUES (53,35,20,'Nước ép dưa hấu',45000,1,45000);
INSERT INTO `reservation_items` VALUES (54,35,21,'Cà phê sữa đá',35000,3,105000);
INSERT INTO `reservation_items` VALUES (55,37,8,'Cơm chiên Dương Châu',95000,1,95000);
INSERT INTO `reservation_items` VALUES (56,37,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (57,37,21,'Cà phê sữa đá',35000,2,70000);
INSERT INTO `reservation_items` VALUES (58,39,14,'Mực hấp gừng',210000,3,630000);
INSERT INTO `reservation_items` VALUES (59,39,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (60,40,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (61,41,14,'Mực hấp gừng',210000,1,210000);
INSERT INTO `reservation_items` VALUES (62,42,13,'Tôm sú nướng muối ớt',350000,3,1050000);
INSERT INTO `reservation_items` VALUES (63,43,16,'Chè khúc bạch',45000,1,45000);
INSERT INTO `reservation_items` VALUES (64,43,6,'Gà nướng mật ong',220000,3,660000);
INSERT INTO `reservation_items` VALUES (65,43,17,'Bánh flan caramel',35000,3,105000);
INSERT INTO `reservation_items` VALUES (66,44,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (67,44,5,'Bò lúc lắc khoai tây',189000,3,567000);
INSERT INTO `reservation_items` VALUES (68,44,18,'Kem dừa',55000,1,55000);
INSERT INTO `reservation_items` VALUES (69,45,18,'Kem dừa',55000,3,165000);
INSERT INTO `reservation_items` VALUES (70,46,8,'Cơm chiên Dương Châu',95000,3,285000);
INSERT INTO `reservation_items` VALUES (71,46,3,'Nộm ngó sen tôm thịt',95000,2,190000);
INSERT INTO `reservation_items` VALUES (72,47,7,'Sườn non rim mắm',165000,1,165000);
INSERT INTO `reservation_items` VALUES (73,47,3,'Nộm ngó sen tôm thịt',95000,1,95000);
INSERT INTO `reservation_items` VALUES (74,48,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (75,48,3,'Nộm ngó sen tôm thịt',95000,3,285000);
INSERT INTO `reservation_items` VALUES (76,48,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (77,49,16,'Chè khúc bạch',45000,2,90000);
INSERT INTO `reservation_items` VALUES (78,49,20,'Nước ép dưa hấu',45000,3,135000);
INSERT INTO `reservation_items` VALUES (79,49,22,'Bia Hà Nội',25000,1,25000);
INSERT INTO `reservation_items` VALUES (80,50,7,'Sườn non rim mắm',165000,2,330000);
INSERT INTO `reservation_items` VALUES (81,50,1,'Gỏi cuốn tôm thịt',65000,2,130000);
INSERT INTO `reservation_items` VALUES (82,50,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (83,51,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (84,51,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (85,52,5,'Bò lúc lắc khoai tây',189000,2,378000);
INSERT INTO `reservation_items` VALUES (86,52,13,'Tôm sú nướng muối ớt',350000,1,350000);
INSERT INTO `reservation_items` VALUES (87,53,19,'Trà đào cam sả',49000,1,49000);
INSERT INTO `reservation_items` VALUES (88,53,13,'Tôm sú nướng muối ớt',350000,1,350000);
INSERT INTO `reservation_items` VALUES (89,53,20,'Nước ép dưa hấu',45000,3,135000);
INSERT INTO `reservation_items` VALUES (90,54,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (91,55,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (92,55,3,'Nộm ngó sen tôm thịt',95000,1,95000);
INSERT INTO `reservation_items` VALUES (93,55,20,'Nước ép dưa hấu',45000,2,90000);
INSERT INTO `reservation_items` VALUES (94,56,8,'Cơm chiên Dương Châu',95000,3,285000);
INSERT INTO `reservation_items` VALUES (95,56,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (96,56,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (97,59,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (98,60,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (99,60,19,'Trà đào cam sả',49000,1,49000);
INSERT INTO `reservation_items` VALUES (100,60,18,'Kem dừa',55000,3,165000);
INSERT INTO `reservation_items` VALUES (101,61,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (102,62,16,'Chè khúc bạch',45000,1,45000);
INSERT INTO `reservation_items` VALUES (103,62,21,'Cà phê sữa đá',35000,3,105000);
INSERT INTO `reservation_items` VALUES (104,63,4,'Súp cua trứng bắc thảo',75000,2,150000);
INSERT INTO `reservation_items` VALUES (105,63,5,'Bò lúc lắc khoai tây',189000,1,189000);
INSERT INTO `reservation_items` VALUES (106,64,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (107,64,4,'Súp cua trứng bắc thảo',75000,2,150000);
INSERT INTO `reservation_items` VALUES (108,64,3,'Nộm ngó sen tôm thịt',95000,2,190000);
INSERT INTO `reservation_items` VALUES (109,66,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (110,66,6,'Gà nướng mật ong',220000,1,220000);
INSERT INTO `reservation_items` VALUES (111,67,15,'Nghêu hấp sả',120000,1,120000);
INSERT INTO `reservation_items` VALUES (112,67,6,'Gà nướng mật ong',220000,3,660000);
INSERT INTO `reservation_items` VALUES (113,67,3,'Nộm ngó sen tôm thịt',95000,3,285000);
INSERT INTO `reservation_items` VALUES (114,68,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (115,68,12,'Lẩu nấm chay',320000,2,640000);
INSERT INTO `reservation_items` VALUES (116,68,2,'Chả giò hải sản',85000,2,170000);
INSERT INTO `reservation_items` VALUES (117,69,7,'Sườn non rim mắm',165000,3,495000);
INSERT INTO `reservation_items` VALUES (118,69,3,'Nộm ngó sen tôm thịt',95000,3,285000);
INSERT INTO `reservation_items` VALUES (119,70,3,'Nộm ngó sen tôm thịt',95000,1,95000);
INSERT INTO `reservation_items` VALUES (120,70,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (121,71,16,'Chè khúc bạch',45000,1,45000);
INSERT INTO `reservation_items` VALUES (122,71,9,'Cá kho tộ',145000,3,435000);
INSERT INTO `reservation_items` VALUES (123,72,13,'Tôm sú nướng muối ớt',350000,3,1050000);
INSERT INTO `reservation_items` VALUES (124,72,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (125,72,2,'Chả giò hải sản',85000,3,255000);
INSERT INTO `reservation_items` VALUES (126,74,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (127,74,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (128,74,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (129,75,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (130,75,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (131,75,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (132,76,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (133,77,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (134,77,8,'Cơm chiên Dương Châu',95000,3,285000);
INSERT INTO `reservation_items` VALUES (135,78,5,'Bò lúc lắc khoai tây',189000,3,567000);
INSERT INTO `reservation_items` VALUES (136,79,14,'Mực hấp gừng',210000,1,210000);
INSERT INTO `reservation_items` VALUES (137,82,10,'Lẩu Thái hải sản',450000,3,1350000);
INSERT INTO `reservation_items` VALUES (138,82,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (139,83,9,'Cá kho tộ',145000,1,145000);
INSERT INTO `reservation_items` VALUES (140,83,18,'Kem dừa',55000,2,110000);
INSERT INTO `reservation_items` VALUES (141,83,19,'Trà đào cam sả',49000,1,49000);
INSERT INTO `reservation_items` VALUES (142,85,13,'Tôm sú nướng muối ớt',350000,1,350000);
INSERT INTO `reservation_items` VALUES (143,85,17,'Bánh flan caramel',35000,3,105000);
INSERT INTO `reservation_items` VALUES (144,87,14,'Mực hấp gừng',210000,2,420000);
INSERT INTO `reservation_items` VALUES (145,89,13,'Tôm sú nướng muối ớt',350000,1,350000);
INSERT INTO `reservation_items` VALUES (146,90,22,'Bia Hà Nội',25000,1,25000);
INSERT INTO `reservation_items` VALUES (147,91,9,'Cá kho tộ',145000,2,290000);
INSERT INTO `reservation_items` VALUES (148,91,1,'Gỏi cuốn tôm thịt',65000,1,65000);
INSERT INTO `reservation_items` VALUES (149,92,17,'Bánh flan caramel',35000,2,70000);
INSERT INTO `reservation_items` VALUES (150,92,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (151,93,12,'Lẩu nấm chay',320000,3,960000);
INSERT INTO `reservation_items` VALUES (152,93,13,'Tôm sú nướng muối ớt',350000,2,700000);
INSERT INTO `reservation_items` VALUES (153,94,12,'Lẩu nấm chay',320000,3,960000);
INSERT INTO `reservation_items` VALUES (154,94,8,'Cơm chiên Dương Châu',95000,3,285000);
INSERT INTO `reservation_items` VALUES (155,94,16,'Chè khúc bạch',45000,1,45000);
INSERT INTO `reservation_items` VALUES (156,95,4,'Súp cua trứng bắc thảo',75000,3,225000);
INSERT INTO `reservation_items` VALUES (157,95,10,'Lẩu Thái hải sản',450000,3,1350000);
INSERT INTO `reservation_items` VALUES (158,96,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (159,99,16,'Chè khúc bạch',45000,2,90000);
INSERT INTO `reservation_items` VALUES (160,99,7,'Sườn non rim mắm',165000,3,495000);
INSERT INTO `reservation_items` VALUES (161,99,5,'Bò lúc lắc khoai tây',189000,2,378000);
INSERT INTO `reservation_items` VALUES (162,100,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (163,100,7,'Sườn non rim mắm',165000,2,330000);
INSERT INTO `reservation_items` VALUES (164,101,8,'Cơm chiên Dương Châu',95000,1,95000);
INSERT INTO `reservation_items` VALUES (165,101,3,'Nộm ngó sen tôm thịt',95000,2,190000);
INSERT INTO `reservation_items` VALUES (166,101,16,'Chè khúc bạch',45000,3,135000);
INSERT INTO `reservation_items` VALUES (167,102,4,'Súp cua trứng bắc thảo',75000,1,75000);
INSERT INTO `reservation_items` VALUES (168,102,21,'Cà phê sữa đá',35000,1,35000);
INSERT INTO `reservation_items` VALUES (169,104,10,'Lẩu Thái hải sản',450000,2,900000);
INSERT INTO `reservation_items` VALUES (170,105,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (171,105,17,'Bánh flan caramel',35000,1,35000);
INSERT INTO `reservation_items` VALUES (172,105,22,'Bia Hà Nội',25000,1,25000);
INSERT INTO `reservation_items` VALUES (173,106,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (174,106,3,'Nộm ngó sen tôm thịt',95000,2,190000);
INSERT INTO `reservation_items` VALUES (175,106,2,'Chả giò hải sản',85000,2,170000);
INSERT INTO `reservation_items` VALUES (176,108,1,'Gỏi cuốn tôm thịt',65000,3,195000);
INSERT INTO `reservation_items` VALUES (177,109,14,'Mực hấp gừng',210000,3,630000);
INSERT INTO `reservation_items` VALUES (178,109,8,'Cơm chiên Dương Châu',95000,2,190000);
INSERT INTO `reservation_items` VALUES (179,109,15,'Nghêu hấp sả',120000,2,240000);
/*!40000 ALTER TABLE `reservation_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) NOT NULL,
  `customer_id` int NOT NULL,
  `table_id` int NOT NULL,
  `slot_id` int NOT NULL,
  `guest_count` int NOT NULL,
  `contact_name` varchar(100) NOT NULL,
  `contact_phone` varchar(20) NOT NULL,
  `contact_email` varchar(120) DEFAULT NULL,
  `note` varchar(500) DEFAULT NULL,
  `status` enum('booked','arrived','completed','no_show','cancelled') NOT NULL DEFAULT 'booked',
  `total_amount` decimal(14,0) NOT NULL DEFAULT '0',
  `cancel_reason` varchar(255) DEFAULT NULL,
  `cancelled_by` int DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `handled_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `active_lock` varchar(30) GENERATED ALWAYS AS ((case when (`status` <> _utf8mb4'cancelled') then concat(`table_id`,_utf8mb4'-',`slot_id`) else NULL end)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reservations_code` (`code`),
  UNIQUE KEY `uq_reservations_active_lock` (`active_lock`),
  KEY `idx_res_customer` (`customer_id`),
  KEY `idx_res_slot` (`slot_id`),
  KEY `idx_res_table` (`table_id`),
  KEY `idx_res_status` (`status`),
  KEY `fk_res_cancelled_by` (`cancelled_by`),
  KEY `fk_res_handled_by` (`handled_by`),
  CONSTRAINT `fk_res_cancelled_by` FOREIGN KEY (`cancelled_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_res_customer` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_res_handled_by` FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_res_slot` FOREIGN KEY (`slot_id`) REFERENCES `service_slots` (`id`),
  CONSTRAINT `fk_res_table` FOREIGN KEY (`table_id`) REFERENCES `dining_tables` (`id`),
  CONSTRAINT `chk_res_guest` CHECK ((`guest_count` >= 1))
) ENGINE=InnoDB AUTO_INCREMENT=111 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (1,'DB2611160001',5,5,1,6,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',1845000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (2,'DB2611160002',6,13,1,6,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',1290000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (3,'DB2611160003',5,1,2,2,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',525000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (4,'DB2611160004',6,5,2,6,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (5,'DB2611160005',5,13,2,6,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',210000,'Thay đổi kế hoạch',5,'2026-11-15 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (6,'DB2611160006',4,12,2,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',150000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (7,'DB2611160007',6,12,3,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (8,'DB2611160008',5,5,3,6,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',1980000,'Thay đổi kế hoạch',5,'2026-11-15 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (9,'DB2611160009',4,7,3,3,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',505000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (10,'DB2611170010',4,7,4,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',375000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (11,'DB2611170011',5,1,4,1,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (12,'DB2611170012',4,10,5,11,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',120000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (13,'DB2611170013',4,7,6,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',189000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (14,'DB2611170014',6,2,6,2,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',220000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (15,'DB2611170015',6,3,6,3,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',780000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (16,'DB2611170016',5,4,6,4,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',35000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (17,'DB2611180017',5,11,7,2,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',1210000,'Thay đổi kế hoạch',5,'2026-11-17 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (18,'DB2611180018',6,1,7,2,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',635000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (19,'DB2611180019',6,4,7,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','no_show',435000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (20,'DB2611180020',6,12,7,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',0,'Thay đổi kế hoạch',6,'2026-11-17 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (21,'DB2611180021',6,4,8,3,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',90000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (22,'DB2611180022',6,2,8,1,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',1420000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (23,'DB2611180023',6,12,8,4,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (24,'DB2611180024',4,9,9,9,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (25,'DB2611180025',5,8,9,8,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',195000,'Thay đổi kế hoạch',5,'2026-11-17 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (26,'DB2611180026',4,11,9,1,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',1082000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (27,'DB2611190027',4,9,10,9,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',324000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (28,'DB2611190028',6,6,10,3,'Hoàng Đức Cường','0934567890',NULL,NULL,'cancelled',75000,'Thay đổi kế hoạch',6,'2026-11-18 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (29,'DB2611190029',5,12,10,4,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',225000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (30,'DB2611190030',6,13,10,5,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',218000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (31,'DB2611190031',6,13,11,6,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (32,'DB2611190032',4,1,11,1,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',180000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (33,'DB2611190033',5,10,12,11,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',130000,'Thay đổi kế hoạch',5,'2026-11-18 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (34,'DB2611190034',6,3,12,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',135000,'Thay đổi kế hoạch',6,'2026-11-18 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (35,'DB2611200035',5,3,13,3,'Phạm Thị Bình','0987654321',NULL,NULL,'no_show',150000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (36,'DB2611200036',5,7,13,3,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (37,'DB2611200037',5,13,14,6,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',200000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (38,'DB2611200038',6,3,15,3,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (39,'DB2611200039',6,1,15,1,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',705000,'Thay đổi kế hoạch',6,'2026-11-19 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (40,'DB2611200040',4,8,15,8,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',195000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (41,'DB2611210041',5,2,16,2,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',210000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (42,'DB2611210042',5,6,16,4,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',1050000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (43,'DB2611210043',6,3,16,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',810000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (44,'DB2611210044',6,10,17,12,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',657000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (45,'DB2611210045',4,11,17,1,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',165000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (46,'DB2611210046',6,8,17,8,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',475000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (47,'DB2611210047',6,1,18,1,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',260000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (48,'DB2611210048',5,4,18,4,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',509000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (49,'DB2611210049',6,7,18,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','no_show',250000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (50,'DB2611220050',5,11,19,2,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',685000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (51,'DB2611220051',5,2,19,2,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',385000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (52,'DB2611220052',6,10,19,11,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',728000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (53,'DB2611220053',4,5,19,6,'Nguyễn Văn An','0912345678',NULL,NULL,'cancelled',534000,'Thay đổi kế hoạch',4,'2026-11-21 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (54,'DB2611220054',6,10,20,12,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',225000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (55,'DB2611220055',6,12,20,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',410000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (56,'DB2611220056',5,4,20,3,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',549000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (57,'DB2611220057',4,1,20,1,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (58,'DB2611220058',5,10,21,12,'Phạm Thị Bình','0987654321',NULL,'Có trẻ nhỏ, cần ghế em bé','completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (59,'DB2611220059',6,3,21,3,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',75000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (60,'DB2611220060',6,2,21,1,'Hoàng Đức Cường','0934567890',NULL,NULL,'no_show',403000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (61,'DB2611220061',4,11,21,2,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',190000,'Thay đổi kế hoạch',4,'2026-11-21 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (62,'DB2611230062',4,7,22,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',150000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (63,'DB2611230063',5,9,22,9,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',339000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (64,'DB2611230064',4,8,22,7,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',1240000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (65,'DB2611230065',4,3,22,3,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (66,'DB2611230066',4,2,23,2,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',410000,NULL,NULL,NULL,2,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (67,'DB2611230067',5,11,23,1,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',1065000,'Thay đổi kế hoạch',5,'2026-11-22 10:00:00',NULL,'2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (68,'DB2611230068',5,1,23,2,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',1000000,'Thay đổi kế hoạch',5,'2026-11-22 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (69,'DB2611230069',5,9,23,10,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',780000,'Thay đổi kế hoạch',5,'2026-11-22 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (70,'DB2611230070',4,7,24,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',285000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (71,'DB2611230071',5,11,24,1,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',480000,'Thay đổi kế hoạch',5,'2026-11-22 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (72,'DB2611240072',6,11,25,1,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',1530000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (73,'DB2611240073',4,6,25,4,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (74,'DB2611240074',6,3,25,4,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',460000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (75,'DB2611240075',6,10,25,12,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',175000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (76,'DB2611240076',6,13,26,6,'Hoàng Đức Cường','0934567890',NULL,NULL,'completed',225000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (77,'DB2611240077',5,10,27,12,'Phạm Thị Bình','0987654321',NULL,NULL,'no_show',350000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (78,'DB2611240078',5,6,27,4,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',567000,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (79,'DB2611250079',4,6,28,4,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','cancelled',210000,'Thay đổi kế hoạch',4,'2026-11-24 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (80,'DB2611250080',4,10,28,12,'Nguyễn Văn An','0912345678',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (81,'DB2611250081',5,5,29,5,'Phạm Thị Bình','0987654321',NULL,NULL,'completed',0,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (82,'DB2611250082',4,13,29,5,'Nguyễn Văn An','0912345678',NULL,NULL,'cancelled',1425000,'Thay đổi kế hoạch',4,'2026-11-24 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (83,'DB2611250083',4,4,29,4,'Nguyễn Văn An','0912345678',NULL,NULL,'cancelled',304000,'Thay đổi kế hoạch',4,'2026-11-24 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (84,'DB2611250084',4,10,30,12,'Nguyễn Văn An','0912345678',NULL,NULL,'no_show',0,NULL,NULL,NULL,2,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (85,'DB2611270085',6,5,34,6,'Hoàng Đức Cường','0934567890',NULL,NULL,'cancelled',455000,'Thay đổi kế hoạch',6,'2026-11-26 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (86,'DB2611270086',4,11,35,2,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (87,'DB2611270087',5,8,36,8,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',420000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (88,'DB2611270088',5,10,36,12,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (89,'DB2611280089',4,6,37,3,'Nguyễn Văn An','0912345678',NULL,NULL,'cancelled',350000,'Thay đổi kế hoạch',4,'2026-11-27 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (90,'DB2611280090',4,3,37,3,'Nguyễn Văn An','0912345678',NULL,NULL,'booked',25000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (91,'DB2611280091',6,13,38,6,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',355000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (92,'DB2611280092',6,7,38,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',260000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (93,'DB2611280093',6,12,39,3,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',1660000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (94,'DB2611290094',5,10,40,12,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',1290000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (95,'DB2611290095',4,9,40,9,'Nguyễn Văn An','0912345678',NULL,NULL,'booked',1575000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (96,'DB2611290096',6,3,42,4,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',900000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (97,'DB2611290097',5,4,42,4,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (98,'DB2611300098',6,12,44,3,'Hoàng Đức Cường','0934567890',NULL,NULL,'booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (99,'DB2611300099',4,10,44,12,'Nguyễn Văn An','0912345678',NULL,NULL,'cancelled',963000,'Thay đổi kế hoạch',4,'2026-11-29 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (100,'DB2611300100',4,5,45,5,'Nguyễn Văn An','0912345678',NULL,NULL,'booked',1230000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (101,'DB2612020101',6,8,49,7,'Hoàng Đức Cường','0934567890',NULL,NULL,'cancelled',420000,'Thay đổi kế hoạch',6,'2026-12-01 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (102,'DB2612020102',5,12,49,3,'Phạm Thị Bình','0987654321',NULL,NULL,'cancelled',110000,'Thay đổi kế hoạch',5,'2026-12-01 10:00:00',NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (103,'DB2612030103',5,2,52,1,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (104,'DB2612030104',5,9,52,9,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',900000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (105,'DB2612030105',5,12,54,3,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',255000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (106,'DB2611260106',5,1,32,2,'Phạm Thị Bình','0987654321',NULL,NULL,'booked',550000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (107,'DB2611260107',4,10,32,12,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (108,'DB2611260108',6,11,32,2,'Hoàng Đức Cường','0934567890',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',195000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (109,'DB2611260109',6,8,33,7,'Hoàng Đức Cường','0934567890',NULL,NULL,'booked',1060000,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
INSERT INTO `reservations` (`id`, `code`, `customer_id`, `table_id`, `slot_id`, `guest_count`, `contact_name`, `contact_phone`, `contact_email`, `note`, `status`, `total_amount`, `cancel_reason`, `cancelled_by`, `cancelled_at`, `handled_by`, `created_at`, `updated_at`) VALUES (110,'DB2611260110',4,3,33,4,'Nguyễn Văn An','0912345678',NULL,'Có trẻ nhỏ, cần ghế em bé','booked',0,NULL,NULL,NULL,NULL,'2026-11-26 08:37:46','2026-11-26 08:37:46');
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_slots`
--

DROP TABLE IF EXISTS `service_slots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_slots` (
  `id` int NOT NULL AUTO_INCREMENT,
  `service_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `label` varchar(50) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_slot_date_start` (`service_date`,`start_time`),
  CONSTRAINT `chk_slot_time` CHECK ((`end_time` > `start_time`))
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_slots`
--

LOCK TABLES `service_slots` WRITE;
/*!40000 ALTER TABLE `service_slots` DISABLE KEYS */;
INSERT INTO `service_slots` VALUES (1,'2026-11-16','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (2,'2026-11-16','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (3,'2026-11-16','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (4,'2026-11-17','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (5,'2026-11-17','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (6,'2026-11-17','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (7,'2026-11-18','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (8,'2026-11-18','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (9,'2026-11-18','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (10,'2026-11-19','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (11,'2026-11-19','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (12,'2026-11-19','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (13,'2026-11-20','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (14,'2026-11-20','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (15,'2026-11-20','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (16,'2026-11-21','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (17,'2026-11-21','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (18,'2026-11-21','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (19,'2026-11-22','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (20,'2026-11-22','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (21,'2026-11-22','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (22,'2026-11-23','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (23,'2026-11-23','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (24,'2026-11-23','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (25,'2026-11-24','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (26,'2026-11-24','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (27,'2026-11-24','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (28,'2026-11-25','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (29,'2026-11-25','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (30,'2026-11-25','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (31,'2026-11-26','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (32,'2026-11-26','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (33,'2026-11-26','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (34,'2026-11-27','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (35,'2026-11-27','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (36,'2026-11-27','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (37,'2026-11-28','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (38,'2026-11-28','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (39,'2026-11-28','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (40,'2026-11-29','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (41,'2026-11-29','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (42,'2026-11-29','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (43,'2026-11-30','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (44,'2026-11-30','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (45,'2026-11-30','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (46,'2026-12-01','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (47,'2026-12-01','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (48,'2026-12-01','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (49,'2026-12-02','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (50,'2026-12-02','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (51,'2026-12-02','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (52,'2026-12-03','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (53,'2026-12-03','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (54,'2026-12-03','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (55,'2026-12-04','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (56,'2026-12-04','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (57,'2026-12-04','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (58,'2026-12-05','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (59,'2026-12-05','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (60,'2026-12-05','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (61,'2026-12-06','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (62,'2026-12-06','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (63,'2026-12-06','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (64,'2026-12-07','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (65,'2026-12-07','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (66,'2026-12-07','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (67,'2026-12-08','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (68,'2026-12-08','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (69,'2026-12-08','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (70,'2026-12-09','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (71,'2026-12-09','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (72,'2026-12-09','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (73,'2026-12-10','11:00:00','13:00:00','Trưa',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (74,'2026-12-10','17:00:00','19:00:00','Tối sớm',1,'2026-11-26 08:37:45');
INSERT INTO `service_slots` VALUES (75,'2026-12-10','19:00:00','21:00:00','Tối muộn',1,'2026-11-26 08:37:45');
/*!40000 ALTER TABLE `service_slots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_sessions`
--

DROP TABLE IF EXISTS `user_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_sessions` (
  `jti` char(36) NOT NULL,
  `user_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` datetime NOT NULL,
  PRIMARY KEY (`jti`),
  KEY `fk_sessions_user` (`user_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_sessions`
--

LOCK TABLES `user_sessions` WRITE;
/*!40000 ALTER TABLE `user_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('customer','staff','admin') NOT NULL DEFAULT 'customer',
  `status` enum('active','locked') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin@tablebook.vn','$2b$10$2Qws3PM4okPn8FLL.gcBgOIiae2Jvy6D7RLczuS3RTNZ59/amv3E2','Quản trị hệ thống','0901000001','admin','active','2026-11-26 08:37:44','2026-11-26 08:37:44');
INSERT INTO `users` VALUES (2,'staff','staff@tablebook.vn','$2b$10$nKmwzVrIAoIAb7SrpU52sOj/dCPlMJYnJQxxlwlgWZfAcp65nnqOm','Trần Thu Hà','0901000002','staff','active','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `users` VALUES (3,'staff2','staff2@tablebook.vn','$2b$10$jK1gpMw/doe8ggsDaUyJfuomg2bfl3.tiZuylwumuhLMtWdR/qAta','Lê Minh Quân','0901000003','staff','active','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `users` VALUES (4,'khach1','khach1@gmail.com','$2b$10$hLLXUm0QMcpQ30Ik3WXNreTLAXgYrj/e6mks3SQOymBPsPTSkQG7G','Nguyễn Văn An','0912345678','customer','active','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `users` VALUES (5,'khach2','khach2@gmail.com','$2b$10$cTPUMgA/I8th4b4rcpUBcexolboCe1QvC1BSTKn7uMt895OFrSIiS','Phạm Thị Bình','0987654321','customer','active','2026-11-26 08:37:45','2026-11-26 08:37:45');
INSERT INTO `users` VALUES (6,'khach3','khach3@gmail.com','$2b$10$EJnDV8JYrMFPZ/lPgc53nuHR39YkrtyC9Vi9XT/ruzF2Quoa4K52q','Hoàng Đức Cường','0934567890','customer','active','2026-11-26 08:37:45','2026-11-26 08:37:45');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-26 15:37:46
