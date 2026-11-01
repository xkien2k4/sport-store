-- =======================================================
-- CƠ SỞ DỮ LIỆU: SPORT STORE - CỬA HÀNG THỂ THAO TRỰC TUYẾN
-- Tương thích: MySQL 5.7+ / 8.0+ / MariaDB 10.4+ trên XAMPP
-- Bảng mã: utf8mb4_unicode_ci (Hỗ trợ tiếng Việt đầy đủ)
-- Động cơ lưu trữ: InnoDB
-- =======================================================

CREATE DATABASE IF NOT EXISTS `sport_store` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sport_store`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `coupon_usages`;
DROP TABLE IF EXISTS `coupons`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `wishlists`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `carts`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `addresses`;
DROP TABLE IF EXISTS `product_variants`;
DROP TABLE IF EXISTS `product_images`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `brands`;
DROP TABLE IF EXISTS `banners`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. BẢNG USERS (Người dùng & Quản trị viên)
CREATE TABLE `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `fullname` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `phone` VARCHAR(20) DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  `status` ENUM('active', 'locked') NOT NULL DEFAULT 'active',
  `avatar` VARCHAR(255) DEFAULT 'default-avatar.png',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. BẢNG CATEGORIES (Danh mục sản phẩm)
CREATE TABLE `categories` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `parent_id` INT UNSIGNED DEFAULT NULL,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `description` TEXT DEFAULT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_category_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. BẢNG BRANDS (Thương hiệu thể thao)
CREATE TABLE `brands` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `logo` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. BẢNG PRODUCTS (Sản phẩm)
CREATE TABLE `products` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT UNSIGNED NOT NULL,
  `brand_id` INT UNSIGNED DEFAULT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `price` DECIMAL(12,2) NOT NULL,
  `sale_price` DECIMAL(12,2) DEFAULT NULL,
  `thumbnail` VARCHAR(255) NOT NULL,
  `short_description` TEXT DEFAULT NULL,
  `description` LONGTEXT DEFAULT NULL,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_new` TINYINT(1) NOT NULL DEFAULT 1,
  `views_count` INT NOT NULL DEFAULT 0,
  `sales_count` INT NOT NULL DEFAULT 0,
  `status` ENUM('active', 'inactive', 'draft') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_product_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_product_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. BẢNG PRODUCT_IMAGES (Thư viện ảnh sản phẩm)
CREATE TABLE `product_images` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_image_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. BẢNG PRODUCT_VARIANTS (Biến thể kích cỡ, màu sắc, tồn kho)
CREATE TABLE `product_variants` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `size` VARCHAR(50) NOT NULL,
  `color` VARCHAR(50) NOT NULL,
  `sku` VARCHAR(60) NOT NULL UNIQUE,
  `price_adjustment` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `stock` INT NOT NULL DEFAULT 10,
  CONSTRAINT `fk_variant_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. BẢNG CARTS (Giỏ hàng người dùng/khách)
CREATE TABLE `carts` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `session_token` VARCHAR(100) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. BẢNG CART_ITEMS (Chi tiết sản phẩm trong giỏ hàng)
CREATE TABLE `cart_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cart_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `variant_id` INT UNSIGNED DEFAULT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_item_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. BẢNG ADDRESSES (Sổ địa chỉ người dùng)
CREATE TABLE `addresses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `recipient_name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `district` VARCHAR(100) NOT NULL,
  `ward` VARCHAR(100) NOT NULL,
  `address_detail` VARCHAR(255) NOT NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT `fk_address_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. BẢNG ORDERS (Đơn hàng)
CREATE TABLE `orders` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_code` VARCHAR(50) NOT NULL UNIQUE,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `customer_email` VARCHAR(191) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `shipping_address` VARCHAR(255) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `shipping_fee` DECIMAL(10,2) NOT NULL DEFAULT 30000.00,
  `grand_total` DECIMAL(12,2) NOT NULL,
  `payment_method` ENUM('cod', 'bank_transfer', 'momo', 'vnpay') NOT NULL DEFAULT 'cod',
  `order_status` ENUM('pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  `note` TEXT DEFAULT NULL,
  `coupon_code` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. BẢNG ORDER_ITEMS (Chi tiết đơn hàng)
CREATE TABLE `order_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `variant_info` VARCHAR(100) DEFAULT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `quantity` INT NOT NULL,
  `total_price` DECIMAL(12,2) NOT NULL,
  CONSTRAINT `fk_order_item_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_item_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. BẢNG PAYMENTS (Lịch sử thanh toán đơn hàng)
CREATE TABLE `payments` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `payment_method` VARCHAR(50) NOT NULL,
  `transaction_code` VARCHAR(100) DEFAULT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `payment_status` ENUM('unpaid', 'paid', 'refunded', 'failed') NOT NULL DEFAULT 'unpaid',
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_payment_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. BẢNG REVIEWS (Đánh giá và nhận xét sản phẩm)
CREATE TABLE `reviews` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `rating` TINYINT NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `comment` TEXT NOT NULL,
  `status` ENUM('approved', 'pending', 'hidden') NOT NULL DEFAULT 'approved',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_review_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. BẢNG WISHLISTS (Sản phẩm yêu thích)
CREATE TABLE `wishlists` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_product` (`user_id`, `product_id`),
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. BẢNG COUPONS (Mã giảm giá khuyến mãi)
CREATE TABLE `coupons` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  `discount_value` DECIMAL(10,2) NOT NULL,
  `min_order_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `max_discount_amount` DECIMAL(12,2) DEFAULT NULL,
  `usage_limit` INT NOT NULL DEFAULT 100,
  `used_count` INT NOT NULL DEFAULT 0,
  `start_date` DATETIME NOT NULL,
  `end_date` DATETIME NOT NULL,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. BẢNG COUPON_USAGES (Lịch sử sử dụng mã giảm giá)
CREATE TABLE `coupon_usages` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `coupon_id` INT UNSIGNED NOT NULL,
  `order_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `discount_amount` DECIMAL(10,2) NOT NULL,
  `used_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_usage_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usage_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. BẢNG BANNERS (Quảng cáo & Khuyến mãi nổi bật)
CREATE TABLE `banners` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` VARCHAR(255) DEFAULT NULL,
  `link` VARCHAR(255) NOT NULL DEFAULT '#',
  `image_url` VARCHAR(255) NOT NULL,
  `position` ENUM('home_slider', 'sidebar', 'footer_banner') NOT NULL DEFAULT 'home_slider',
  `display_order` INT NOT NULL DEFAULT 0,
  `status` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. BẢNG CONTACT_MESSAGES (Tin nhắn phản hồi từ khách)
CREATE TABLE `contact_messages` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =======================================================
-- DỮ LIỆU MẪU (SEED DATA CHUẨN THỰC TẾ)
-- =======================================================

-- 1. USERS:
-- Admin: admin@sportstore.vn / admin123 (Mã hóa bằng password_hash)
-- Khách: khachhang@sportstore.vn / 123456
-- Hash password_hash('admin123', PASSWORD_BCRYPT): $2y$10$wT8KzI6m6CkJQn39sP5oQerC7pY/rN9F56c1B61Zf14qZsqJk3gCq
-- Hash password_hash('123456', PASSWORD_BCRYPT): $2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
INSERT INTO `users` (`id`, `fullname`, `email`, `phone`, `password`, `role`, `status`) VALUES
(1, 'Quản Trị Viên Hệ Thống', 'admin@sportstore.vn', '0901234567', '$2y$10$wT8KzI6m6CkJQn39sP5oQerC7pY/rN9F56c1B61Zf14qZsqJk3gCq', 'admin', 'active'),
(2, 'Nguyễn Văn Hùng', 'khachhang@sportstore.vn', '0912345678', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', 'active'),
(3, 'Trần Minh Tuấn', 'tuan.tran@gmail.com', '0987654321', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', 'active');

-- 2. CATEGORIES (Danh mục thể thao)
INSERT INTO `categories` (`id`, `parent_id`, `name`, `slug`, `description`, `display_order`, `status`) VALUES
(1, NULL, 'Áo Bóng Đá', 'ao-bong-da', 'Áo đấu câu lạc bộ châu Âu, đội tuyển quốc gia chất lượng cao', 1, 1),
(2, NULL, 'Giày Thể Thao', 'giay-the-thao', 'Giày đá bóng sân cỏ nhân tạo, sân tự nhiên, giày chạy bộ', 2, 1),
(3, NULL, 'Quần Áo Tập Gym', 'quan-ao-tap-gym', 'Đồ tập gym, yoga, training co giãn thấm hút mồ hôi tối ưu', 3, 1),
(4, NULL, 'Bóng Thể Thao', 'bong-the-thao', 'Bóng đá thi đấu, bóng rổ da PU, bóng chuyền tiêu chuẩn', 4, 1),
(5, NULL, 'Găng Tay & Tất', 'gang-tay-tat', 'Găng tay thủ môn dính bóng cao cấp, tất chống trơn chuyên dụng', 5, 1),
(6, NULL, 'Balo & Túi Thể Thao', 'balo-tui-the-thao', 'Balo đựng giày, túi trống thể thao du lịch kháng nước', 6, 1),
(7, NULL, 'Phụ Kiện Thể Thao', 'phu-kien-the-thao', 'Băng cổ chân, bình nước gym, dây kháng lực, đồng hồ đếm bước', 7, 1);

-- 3. BRANDS (Thương hiệu)
INSERT INTO `brands` (`id`, `name`, `slug`, `logo`, `description`) VALUES
(1, 'Nike', 'nike', 'nike.png', 'Thương hiệu thể thao hàng đầu thế giới từ Mỹ'),
(2, 'Adidas', 'adidas', 'adidas.png', 'Thương hiệu 3 sọc trứ danh nước Đức'),
(3, 'Puma', 'puma', 'puma.png', 'Báo đốm thể thao tốc độ và cá tính'),
(4, 'Mizuno', 'mizuno', 'mizuno.png', 'Đỉnh cao chất lượng và độ bền đến từ Nhật Bản'),
(5, 'Under Armour', 'under-armour', 'under-armour.png', 'Thương hiệu đồ tập Gym & Fitness hiệu suất cao'),
(6, 'Molten', 'molten', 'molten.png', 'Nhà sản xuất bóng thi đấu chính thức các giải thế giới');

-- 4. PRODUCTS (20+ Sản phẩm thể thao thực tế)
INSERT INTO `products` (`id`, `category_id`, `brand_id`, `name`, `slug`, `sku`, `price`, `sale_price`, `thumbnail`, `short_description`, `description`, `stock_quantity`, `is_featured`, `is_new`, `sales_count`, `status`) VALUES
(1, 1, 2, 'Áo Đấu Real Madrid Sân Nhà 24/25 Bản Player', 'ao-dau-real-madrid-san-nha-24-25', 'RM-HOME-2425', 450000.00, 380000.00, 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800&auto=format&fit=crop&q=80', 'Áo bóng đá Real Madrid chính hãng màu trắng hoàng gia, chất liệu dệt kim Heat.Rdy thoáng mát.', 'Chất liệu thun lạnh cao cấp, co giãn 4 chiều thấm hút mồ hôi tối đa. Logo dệt kim tinh xảo cùng hoa văn chìm phong cách hoàng gia Tây Ban Nha. Form chuẩn cầu thủ mang lại cảm giác thoải mái trên sân.', 85, 1, 1, 142, 'active'),
(2, 1, 1, 'Áo Đấu Tuyển Bồ Đào Nha Euro 2024 - Ronaldo #7', 'ao-dau-bo-dao-nha-euro-2024-cr7', 'POR-CR7-2024', 420000.00, 360000.00, 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&auto=format&fit=crop&q=80', 'Mẫu áo đấu số 7 huyền thoại Cristiano Ronaldo, sắc đỏ ngọc bích truyền thống.', 'Công nghệ Dri-FIT ADV siêu nhẹ, thoát nhiệt nhanh chóng. Số áo và tên được in nhiệt chuẩn font quốc tế bền bỉ theo thời gian.', 110, 1, 1, 210, 'active'),
(3, 1, 1, 'Áo Đấu Barcelona Sân Khách Senyera 24/25', 'ao-dau-barcelona-san-khach-24-25', 'BARCA-AWAY-2425', 420000.00, 350000.00, 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=800&auto=format&fit=crop&q=80', 'Mẫu áo sọc vàng đỏ rực rỡ tượng trưng xứ Catalan kiêu hãnh.', 'Vải poly mè kim cương nhẹ và thoáng, khả năng khử mùi hôi hiệu quả trong suốt 90 phút thi đấu cường độ cao.', 60, 0, 1, 78, 'active'),
(4, 1, 2, 'Áo Đội Tuyển Việt Nam Sân Nhà Màu Đỏ Tự Hào', 'ao-doi-tuyen-viet-nam-san-nha', 'VN-NATIONAL-RED', 350000.00, 299000.00, 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80', 'Ngôi sao vàng 5 cánh trước ngực, vải sợi dệt tổ ong kháng khuẩn.', 'Thiết kế đậm tinh thần dân tộc dành cho người hâm mộ và cầu thủ phong trào. Form áo chuẩn vóc dáng người Việt.', 95, 1, 0, 320, 'active'),
(5, 2, 1, 'Giày Đá Bóng Nike Mercurial Superfly 9 Academy TF', 'giay-da-bong-nike-mercurial-superfly-9-academy-tf', 'NIKE-MERC-TF09', 1950000.00, 1690000.00, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80', 'Bộ đệm Zoom Air độc quyền, cổ thun ôm mắt cá chân, đinh dăm bám sân cực tốt.', 'Dòng giày tốc độ được thiết kế cho mặt sân cỏ nhân tạo 5-7 người. Thân giày bằng chất liệu da tổng hợp mềm mại giúp khống chế bóng tự tin ở tốc độ cao.', 40, 1, 1, 89, 'active'),
(6, 2, 2, 'Giày Đá Bóng Adidas Predator Accuracy.3 TF Chuyên Sút', 'giay-da-bong-adidas-predator-accuracy-3-tf', 'ADI-PRED-ACC3', 1850000.00, 1550000.00, 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&auto=format&fit=crop&q=80', 'Gai cao su High-Definition Texture hỗ trợ những đường chuyền và cú sút xoáy hiểm hóc.', 'Đế giữa Bounce êm ái giảm phản lực từ mặt sân cỏ nhân tạo lên khớp gối và gót chân.', 32, 1, 0, 64, 'active'),
(7, 2, 4, 'Giày Bóng Đá Mizuno Morelia Neo 3 Pro TF Da Thật', 'giay-da-bong-mizuno-morelia-neo-3-pro-tf', 'MIZ-NEO3-PRO', 2450000.00, 2150000.00, 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=800&auto=format&fit=crop&q=80', 'Chất liệu da Kangaroo tự nhiên siêu êm, form giày bè phù hợp chân người Việt.', 'Một trong những đôi giày được yêu thích nhất tại Việt Nam. Khả năng cảm giác bóng chân thật và độ bền vượt trội qua năm tháng.', 28, 1, 0, 115, 'active'),
(8, 2, 1, 'Giày Chạy Bộ Nike Air Zoom Pegasus 40 Êm Ái', 'giay-chay-bo-nike-air-zoom-pegasus-40', 'NIKE-PEGASUS-40', 2890000.00, 2450000.00, 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80', 'Đôi giày chạy bộ đa năng biểu tượng với đệm bọt React và 2 túi khí Air Zoom.', 'Hỗ trợ cự ly từ 5km đến 42km marathon. Thân lưới thoáng khí không gây hầm bí chân khi chạy dưới thời tiết nắng nóng.', 50, 0, 1, 95, 'active'),
(9, 3, 5, 'Áo Thun Tập Gym Under Armour HeatGear Compression', 'ao-thun-tap-gym-under-armour-heatgear', 'UA-HEATGEAR-COMP', 550000.00, 450000.00, 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&auto=format&fit=crop&q=80', 'Dáng ôm sát body trợ lực cơ bắp, chất vải siêu nhẹ khô nhanh trong 15 phút.', 'Giảm rung chấn cơ, kích thích tuần hoàn máu khi nâng tạ nặng hoặc tập cardio cường độ cao.', 70, 1, 1, 130, 'active'),
(10, 3, 2, 'Quần Short Tập Luyện Thể Thao Adidas Aeroready 2 Lớp', 'quan-short-tap-luyen-adidas-aeroready-2-lop', 'ADI-AERO-SHORT', 480000.00, 390000.00, 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80', 'Tích hợp quần lót bó cơ bên trong chống cọ xát, có túi khóa zip đựng điện thoại.', 'Lưng thun co giãn có dây rút tinh chỉnh độ vừa vặn, vạt xẻ tà tăng biên độ cử động khớp háng.', 90, 0, 0, 88, 'active'),
(11, 4, 6, 'Quả Bóng Đá Molten F5A5000 Đạt Chuẩn FIFA Quality Pro', 'qua-bong-da-molten-f5a5000-fifa-pro', 'MOLTEN-F5A5000', 1650000.00, 1390000.00, 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?w=800&auto=format&fit=crop&q=80', 'Bóng thi đấu chính thức cấp quốc gia công nghệ dán nhiệt ACENTEC không thấm nước.', 'Quỹ đạo bay chuẩn xác, ruột bóng giữ hơi cực lâu, độ nảy đồng đều trên mọi điểm tiếp xúc.', 35, 1, 1, 52, 'active'),
(12, 4, 6, 'Quả Bóng Rổ Da PU Molten BG4500 Số 7 Thi Đấu', 'qua-bong-ro-molten-bg4500-size-7', 'MOLTEN-BG4500-7', 1150000.00, 950000.00, 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&auto=format&fit=crop&q=80', 'Bóng rổ da PU tổng hợp hạt nhám sâu tăng độ bám tay, tiêu chuẩn FIBA.', 'Thích hợp cho cả mặt sân xi măng ngoài trời và sàn gỗ trong nhà. Khả năng nhồi bóng đầm tay chắc chắn.', 45, 0, 0, 43, 'active'),
(13, 5, 3, 'Găng Tay Thủ Môn Puma Future Ultimate NC Có Xương Tháo Rời', 'gang-tay-thu-mon-puma-future-ultimate-nc', 'PUMA-FUTURE-GK', 1250000.00, 990000.00, 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&auto=format&fit=crop&q=80', 'Mút cao su Đức dày 4mm dính bóng cực đỉnh dưới trời mưa, có xương bảo vệ ngón tay.', 'Mặt mu làm bằng sợi dệt kim linh hoạt hỗ trợ đấm bóng uy lực và chính xác.', 25, 1, 1, 38, 'active'),
(14, 5, 1, 'Combo 3 Đôi Tất Bóng Đá Chống Trơn Dệt Kim Siêu Bám', 'combo-3-doi-tat-chong-tron-the-thao', 'SOCK-GRIP-3P', 150000.00, 119000.00, 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&auto=format&fit=crop&q=80', 'Đế silicon dẻo chống trượt bên trong giày đá bóng, hạn chế phồng rộp bàn chân.', 'Sợi cotton dệt thoáng khí, co giãn tốt ở cổ chân giúp ôm sát và hỗ trợ cơ bắp chân.', 300, 0, 1, 580, 'active'),
(15, 6, 1, 'Balo Thể Thao Nike Brasilia 9.5 Đựng Giày Độc Lập', 'balo-the-thao-nike-brasilia-95', 'NIKE-BRASILIA-95', 790000.00, 650000.00, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80', 'Dung tích 24L, có ngăn riêng để giày đá bóng và quần áo ướt có lỗ thông khí.', 'Chất liệu polyester chống thấm nước mưa nhỏ, quai đeo đệm êm giảm áp lực lên vai.', 65, 1, 0, 140, 'active'),
(16, 6, 2, 'Túi Trống Tập Gym Adidas Defender Duffel Cỡ Vừa', 'tui-trong-tap-gym-adidas-defender', 'ADI-DEFENDER-DUFF', 650000.00, 520000.00, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80', 'Thiết kế thể thao khỏe khoắn chứa thoải mái 2 bộ đồ, giày, bình nước và găng tay.', 'Đáy túi bọc chất liệu TPE kháng mài mòn và kháng nước khi đặt dưới sàn phòng tập.', 80, 0, 0, 75, 'active'),
(17, 7, 5, 'Bộ Dây Kháng Lực Đa Năng 5 Mức Kháng Tập Toàn Thân', 'bo-day-khang-luc-5-muc-the-thao', 'RESIST-BAND-5IN1', 280000.00, 199000.00, 'https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?w=800&auto=format&fit=crop&q=80', 'Chất liệu cao su latex thiên nhiên đàn hồi cao từ 10 lbs đến 50 lbs kèm quai đeo chân.', 'Giải pháp tập gym và phục hồi cơ bắp tại nhà, văn phòng hoặc khi đi du lịch tiện lợi.', 150, 0, 1, 230, 'active'),
(18, 7, 1, 'Bình Nước Thể Thao Nike HyperFuel 700ml Nắp Bóp Thông Minh', 'binh-nuoc-the-thao-nike-hyperfuel-700ml', 'NIKE-HYPERFUEL-700', 320000.00, 260000.00, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80', 'Nắp van chống tràn tự động đóng mở khi bóp uống, chất liệu không chứa BPA an toàn.', 'Thân bình có vạch đo thể tích nước và rãnh cao su chống trơn trượt khi ra mồ hôi tay.', 120, 0, 0, 195, 'active'),
(19, 1, 3, 'Áo Đấu Manchester City Sân Nhà 24/25 Champions', 'ao-dau-man-city-san-nha-24-25', 'MC-HOME-2425', 430000.00, 365000.00, 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800&auto=format&fit=crop&q=80', 'Sắc xanh Sky Blue đặc trưng, logo cúp Premier League mạ vàng lấp lánh.', 'Chất thun mè siêu mát, co giãn thể thao chuyên dụng phù hợp thi đấu bóng đá sân 7 và sân 11.', 75, 1, 1, 98, 'active'),
(20, 2, 3, 'Giày Đá Bóng Puma Future 7 Match TT Cực Ôm Chân', 'giay-da-bong-puma-future-7-match-tt', 'PUMA-FUT7-MATCH', 1750000.00, 1450000.00, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&auto=format&fit=crop&q=80', 'Dải băng nén Fuzionfit360 thích ứng theo dáng bàn chân, đá được cả khi không xỏ dây.', 'Mặt đế Dynamic Motion System tối đa hóa gia tốc và khả năng chuyển hướng đột ngột.', 38, 0, 1, 47, 'active'),
(21, 3, 1, 'Bộ Quần Áo Thể Thao Tập Gym Nam Nike Dri-FIT Academy', 'bo-quan-ao-the-thao-nike-dri-fit-academy', 'NIKE-ACAD-SET', 890000.00, 750000.00, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80', 'Bộ đồ gồm 1 áo thun và 1 quần short thể thao đồng bộ màu đen phối xám khói sang trọng.', 'Chất thun thể thao mềm mại, không nhăn, không bai nhão dù giặt máy nhiều lần.', 80, 1, 0, 160, 'active');

-- 5. PRODUCT_VARIANTS (Kích thước & màu sắc)
INSERT INTO `product_variants` (`product_id`, `size`, `color`, `sku`, `stock`) VALUES
(1, 'S', 'Trắng Hoàng Gia', 'RM-2425-S', 20),
(1, 'M', 'Trắng Hoàng Gia', 'RM-2425-M', 35),
(1, 'L', 'Trắng Hoàng Gia', 'RM-2425-L', 20),
(1, 'XL', 'Trắng Hoàng Gia', 'RM-2425-XL', 10),
(2, 'M', 'Đỏ Ngọc Bích', 'POR-2024-M', 45),
(2, 'L', 'Đỏ Ngọc Bích', 'POR-2024-L', 40),
(2, 'XL', 'Đỏ Ngọc Bích', 'POR-2024-XL', 25),
(5, '40', 'Hồng Cam dạ quang', 'NIKE-TF09-40', 10),
(5, '41', 'Hồng Cam dạ quang', 'NIKE-TF09-41', 15),
(5, '42', 'Hồng Cam dạ quang', 'NIKE-TF09-42', 12),
(5, '43', 'Hồng Cam dạ quang', 'NIKE-TF09-43', 3),
(6, '40', 'Đen Sọc Trắng', 'ADI-ACC3-40', 8),
(6, '41', 'Đen Sọc Trắng', 'ADI-ACC3-41', 12),
(6, '42', 'Đen Sọc Trắng', 'ADI-ACC3-42', 12),
(7, '40', 'Trắng Xanh', 'MIZ-NEO3-40', 6),
(7, '41', 'Trắng Xanh', 'MIZ-NEO3-41', 14),
(7, '42', 'Trắng Xanh', 'MIZ-NEO3-42', 8),
(8, '41', 'Đen Trắng', 'PEG40-41', 15),
(8, '42', 'Đen Trắng', 'PEG40-42', 20),
(9, 'M', 'Đen Nam Tính', 'UA-HG-M', 30),
(9, 'L', 'Đen Nam Tính', 'UA-HG-L', 30),
(13, 'Size 8', 'Đen Vàng Neon', 'PUMA-GK-8', 10),
(13, 'Size 9', 'Đen Vàng Neon', 'PUMA-GK-9', 15),
(15, 'Free Size', 'Đen Phối Bạc', 'NIKE-BRA-FS', 65);

-- 6. COUPONS (Mã giảm giá)
INSERT INTO `coupons` (`id`, `code`, `discount_type`, `discount_value`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `used_count`, `start_date`, `end_date`, `status`) VALUES
(1, 'SPORT10', 'percentage', 10.00, 300000.00, 100000.00, 500, 24, '2025-01-01 00:00:00', '2027-12-31 23:59:59', 1),
(2, 'FREESHIP', 'fixed', 30000.00, 250000.00, 30000.00, 300, 68, '2025-01-01 00:00:00', '2027-12-31 23:59:59', 1),
(3, 'VIPSPORT', 'fixed', 100000.00, 1000000.00, 100000.00, 100, 12, '2025-01-01 00:00:00', '2027-12-31 23:59:59', 1);

-- 7. BANNERS (Quảng cáo khuyến mãi)
INSERT INTO `banners` (`id`, `title`, `subtitle`, `link`, `image_url`, `position`, `display_order`, `status`) VALUES
(1, 'BÙNG NỔ MÙA GIẢI MỚI 2026', 'Giảm đến 40% cho toàn bộ áo đấu và giày bóng đá chính hãng', 'index.php?page=products&category=1', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1600&auto=format&fit=crop&q=80', 'home_slider', 1, 1),
(2, 'CHẠY BỘ & GYM BỨT PHÁ 2026', 'Bộ sưu tập giày chạy bộ và đồ tập gym mới nhất', 'index.php?page=products&category=2', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&auto=format&fit=crop&q=80', 'home_slider', 2, 1);

-- 8. ORDERS & ORDER_ITEMS (Đơn hàng mẫu)
INSERT INTO `orders` (`id`, `order_code`, `user_id`, `customer_name`, `customer_email`, `customer_phone`, `shipping_address`, `subtotal`, `discount_amount`, `shipping_fee`, `grand_total`, `payment_method`, `order_status`, `note`) VALUES
(1, 'DH2025001', 2, 'Nguyễn Văn Hùng', 'khachhang@sportstore.vn', '0912345678', 'Số 123 Đường Cầu Giấy, Phường Dịch Vọng, Quận Cầu Giấy, Hà Nội', 1690000.00, 30000.00, 30000.00, 1690000.00, 'cod', 'delivered', 'Giao hàng giờ hành chính giúp mình'),
(2, 'DH2025002', 3, 'Trần Minh Tuấn', 'tuan.tran@gmail.com', '0987654321', 'Số 45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', 740000.00, 0.00, 30000.00, 770000.00, 'cod', 'shipping', 'Gọi trước khi giao 15 phút'),
(3, 'DH2025003', 2, 'Nguyễn Văn Hùng', 'khachhang@sportstore.vn', '0912345678', 'Số 123 Đường Cầu Giấy, Hà Nội', 450000.00, 0.00, 30000.00, 480000.00, 'bank_transfer', 'pending', 'Đã chuyển khoản qua Vietcombank');

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `variant_info`, `unit_price`, `quantity`, `total_price`) VALUES
(1, 1, 5, 'Giày Đá Bóng Nike Mercurial Superfly 9 Academy TF', 'Size 41 | Hồng Cam', 1690000.00, 1, 1690000.00),
(2, 2, 1, 'Áo Đấu Real Madrid Sân Nhà 24/25 Bản Player', 'Size L | Trắng', 380000.00, 1, 380000.00),
(3, 2, 2, 'Áo Đấu Tuyển Bồ Đào Nha Euro 2024 - Ronaldo #7', 'Size L | Đỏ', 360000.00, 1, 360000.00),
(4, 3, 9, 'Áo Thun Tập Gym Under Armour HeatGear Compression', 'Size M | Đen', 450000.00, 1, 450000.00);

-- 9. REVIEWS (Đánh giá khách hàng)
INSERT INTO `reviews` (`id`, `product_id`, `user_id`, `rating`, `comment`, `status`) VALUES
(1, 1, 2, 5, 'Áo Real Madrid cực đẹp, vải dệt kim sờ mát tay và form chuẩn người. Rất hài lòng!', 'approved'),
(2, 5, 2, 5, 'Giày bám sân tốt, đá sân 7 cỏ nhân tạo êm chân không bị đau gót hay lật cổ chân.', 'approved'),
(3, 2, 3, 5, 'Chất lượng áo Bồ Đào Nha in ấn sắc nét, đúng chuẩn hàng shop mô tả. Sẽ ủng hộ tiếp.', 'approved');

-- 10. WISHLIST (Yêu thích mẫu)
INSERT INTO `wishlists` (`id`, `user_id`, `product_id`) VALUES
(1, 2, 7),
(2, 2, 11);
