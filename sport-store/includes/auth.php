<?php
/**
 * SPORT STORE - KIỂM SOÁT PHÂN QUYỀN VÀ TRẠNG THÁI ĐĂNG NHẬP
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Kiểm tra xem người dùng đã đăng nhập chưa
 */
function isLoggedIn() {
    return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
}

/**
 * Lấy thông tin người dùng hiện tại
 */
function getCurrentUser() {
    if (!isLoggedIn()) {
        return null;
    }
    return [
        'id'       => $_SESSION['user_id'],
        'fullname' => $_SESSION['user_fullname'] ?? '',
        'email'    => $_SESSION['user_email'] ?? '',
        'phone'    => $_SESSION['user_phone'] ?? '',
        'role'     => $_SESSION['user_role'] ?? 'customer'
    ];
}

/**
 * Kiểm tra xem người dùng có phải Admin không
 */
function isAdmin() {
    return isLoggedIn() && (isset($_SESSION['user_role']) && $_SESSION['user_role'] === 'admin');
}

/**
 * Bắt buộc người dùng phải đăng nhập
 */
function requireLogin() {
    if (!isLoggedIn()) {
        setFlash('warning', 'Vui lòng đăng nhập để tiếp tục thao tác.');
        redirect(SITE_URL . '/index.php?page=login');
    }
}

/**
 * Bắt buộc quyền Admin để vào trang quản trị
 */
function requireAdmin() {
    if (!isAdmin()) {
        setFlash('danger', 'Bạn không có quyền truy cập vào trang Quản trị viên (Admin).');
        redirect(SITE_URL . '/index.php?page=login');
    }
}
