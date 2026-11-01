<?php
/**
 * SPORT STORE - CẤU HÌNH TÍCH HỢP SEPAY (sepay.vn)
 * Tự động hóa thanh toán ngân hàng MB Bank qua Webhook
 */

// API Key lấy từ cấu hình SePay (Dashboard -> Cài đặt -> API Key)
define('SEPAY_API_KEY', 'YOUR_SEPAY_API_KEY_HERE');

// Token bảo mật Webhook (do bạn tự đặt trên SePay để xác thực nguồn gửi)
define('SEPAY_WEBHOOK_TOKEN', 'SPORT_STORE_SECURE_TOKEN_2025');

// Thông tin tài khoản ngân hàng liên kết trên SePay
define('SEPAY_BANK_NAME', 'MBBank');
define('SEPAY_ACCOUNT_NUMBER', '0036218092005');

// Tiền tố nội dung chuyển khoản để SePay và hệ thống nhận diện đúng đơn
// Ví dụ khách chuyển: SPORT DH2025001 hoặc SPORT SP123456
define('SEPAY_PREFIX', 'SPORT');
