<?php
/**
 * SPORT STORE - CÁC HÀM TIỆN ÍCH DÙNG CHUNG
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Định dạng tiền tệ Việt Nam (VNĐ)
 */
function formatPrice($amount) {
    return number_format((float)$amount, 0, ',', '.') . ' ₫';
}

/**
 * Làm sạch dữ liệu đầu vào chống XSS
 */
function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

/**
 * Chuyển hướng trang an toàn
 */
function redirect($url) {
    header("Location: " . $url);
    exit;
}

/**
 * Thiết lập thông báo flash session
 */
function setFlash($type, $message) {
    $_SESSION['flash'] = [
        'type' => $type, // 'success', 'danger', 'warning', 'info'
        'message' => $message
    ];
}

/**
 * Hiển thị thông báo flash
 */
function displayFlash() {
    if (isset($_SESSION['flash'])) {
        $type = $_SESSION['flash']['type'];
        $msg = $_SESSION['flash']['message'];
        unset($_SESSION['flash']);
        echo "<div class='alert alert-{$type} alert-dismissible fade show' role='alert'>
                {$msg}
                <button type='button' class='btn-close' data-bs-dismiss='alert' aria-label='Close'></button>
              </div>";
    }
}

/**
 * Tạo chuỗi ngẫu nhiên mã đơn hàng
 */
function generateOrderCode() {
    return 'SP' . date('ymd') . strtoupper(substr(md5(uniqid(rand(), true)), 0, 4));
}

/**
 * Tạo token CSRF
 */
function generateCsrfToken() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Kiểm tra token CSRF
 */
function verifyCsrfToken($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Lấy số lượng sản phẩm trong giỏ hàng
 */
function getCartCount() {
    if (!isset($_SESSION['cart']) || !is_array($_SESSION['cart'])) {
        return 0;
    }
    $totalCount = 0;
    foreach ($_SESSION['cart'] as $item) {
        $totalCount += (int)($item['quantity'] ?? 0);
    }
    return $totalCount;
}

/**
 * Tạo slug từ tiếng Việt có dấu
 */
function createSlug($str) {
    $str = trim(mb_strtolower($str));
    $str = preg_replace('/(à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ)/', 'a', $str);
    $str = preg_replace('/(è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ)/', 'e', $str);
    $str = preg_replace('/(ì|í|ị|ỉ|ĩ)/', 'i', $str);
    $str = preg_replace('/(ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ)/', 'o', $str);
    $str = preg_replace('/(ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ)/', 'u', $str);
    $str = preg_replace('/(ỳ|ý|ỵ|ỷ|ỹ)/', 'y', $str);
    $str = preg_replace('/(đ)/', 'd', $str);
    $str = preg_replace('/[^a-z0-9-\s]/', '', $str);
    $str = preg_replace('/([\s]+)/', '-', $str);
    return $str;
}

/**
 * Lấy nhãn trạng thái đơn hàng tiếng Việt
 */
function getOrderStatusBadge($status) {
    $badges = [
        'pending'    => ['label' => 'Chờ xác nhận', 'class' => 'bg-warning text-dark'],
        'confirmed'  => ['label' => 'Đã xác nhận', 'class' => 'bg-info text-white'],
        'processing' => ['label' => 'Đang chuẩn bị', 'class' => 'bg-primary text-white'],
        'shipping'   => ['label' => 'Đang giao hàng', 'class' => 'bg-info text-dark'],
        'delivered'  => ['label' => 'Đã giao hàng', 'class' => 'bg-success text-white'],
        'cancelled'  => ['label' => 'Đã hủy', 'class' => 'bg-danger text-white']
    ];
    $info = $badges[$status] ?? ['label' => $status, 'class' => 'bg-secondary text-white'];
    return "<span class='badge {$info['class']}'>{$info['label']}</span>";
}

/**
 * Tạo URL mã QR VietQR động qua MB Bank (quét được bằng MB Bank, tất cả app ngân hàng và ví Momo)
 */
function generateVietQrUrl($amount, $orderCode) {
    $bankCode = defined('BANK_CODE') ? BANK_CODE : 'MB';
    $accountNumber = defined('BANK_ACCOUNT_NUMBER') ? BANK_ACCOUNT_NUMBER : '0036218092005';
    $accountHolder = urlencode(defined('BANK_ACCOUNT_HOLDER') ? BANK_ACCOUNT_HOLDER : 'SPORT STORE');
    $content = urlencode('SPORT ' . $orderCode);
    $amt = (int)$amount;
    return "https://img.vietqr.io/image/{$bankCode}-{$accountNumber}-compact2.png?amount={$amt}&addInfo={$content}&accountName={$accountHolder}";
}
