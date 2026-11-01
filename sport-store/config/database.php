<?php
/**
 * SPORT STORE - CẤU HÌNH KẾT NỐI CƠ SỞ DỮ LIỆU MYSQL BẰNG PDO
 * Tương thích XAMPP (Apache + MySQL/MariaDB)
 */

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'sport_store');
define('DB_PORT', '3306');

// Đường dẫn gốc của website trên localhost XAMPP
define('SITE_URL', 'http://localhost/sport-store');
define('ADMIN_URL', 'http://localhost/sport-store/admin');

// Cấu hình tài khoản ngân hàng nhận thanh toán (MB Bank & Momo QR)
define('BANK_CODE', 'MB');
define('BANK_NAME', 'MB Bank (Ngân hàng TMCP Quân Đội)');
define('BANK_ACCOUNT_NUMBER', '0036218092005');
define('BANK_ACCOUNT_HOLDER', 'SPORT STORE');

function getDBConnection() {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            die("<div style='font-family:sans-serif;padding:20px;margin:20px auto;max-width:600px;background:#fee2e2;border:1px solid #ef4444;border-radius:8px;color:#991b1b;'>
                <h3 style='margin-top:0;'>Lỗi kết nối cơ sở dữ liệu MySQL</h3>
                <p>Không thể kết nối đến database <strong>" . DB_NAME . "</strong> trên <strong>" . DB_HOST . "</strong>.</p>
                <p><strong>Hướng dẫn khắc phục:</strong></p>
                <ol>
                    <li>Mở XAMPP Control Panel và bật module <strong>MySQL</strong>.</li>
                    <li>Truy cập <a href='http://localhost/phpmyadmin' target='_blank'>http://localhost/phpmyadmin</a>.</li>
                    <li>Tạo cơ sở dữ liệu có tên <code>" . DB_NAME . "</code> và chọn bảng mã <code>utf8mb4_unicode_ci</code>.</li>
                    <li>Import file <code>database.sql</code> trong thư mục dự án.</li>
                </ol>
                <small>Chi tiết lỗi: " . htmlspecialchars($e->getMessage()) . "</small>
            </div>");
        }
    }
    return $pdo;
}
