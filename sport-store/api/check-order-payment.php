<?php
/**
 * SPORT STORE - KIỂM TRA TRẠNG THÁI THANH TOÁN ĐƠN HÀNG (REALTIME POLLING)
 * Gọi từ AJAX mỗi 2-3 giây trên màn hình xác nhận đơn hàng
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';

$orderCode = sanitize($_GET['code'] ?? '');

if (empty($orderCode)) {
    echo json_encode(['success' => false, 'message' => 'Thiếu mã đơn hàng']);
    exit;
}

$conn = getDBConnection();

$stmt = $conn->prepare("
    SELECT o.id, o.order_code, o.order_status, o.grand_total, 
           COALESCE(p.payment_status, 'unpaid') as payment_status,
           p.transaction_code, p.paid_at
    FROM orders o
    LEFT JOIN payments p ON o.id = p.order_id
    WHERE o.order_code = ?
");
$stmt->execute([$orderCode]);
$order = $stmt->fetch();

if (!$order) {
    echo json_encode(['success' => false, 'message' => 'Không tìm thấy đơn hàng']);
    exit;
}

$isPaid = ($order['payment_status'] === 'paid') || ($order['order_status'] !== 'pending' && $order['order_status'] !== 'cancelled');

echo json_encode([
    'success' => true,
    'order_code' => $order['order_code'],
    'order_status' => $order['order_status'],
    'payment_status' => $order['payment_status'],
    'is_paid' => $isPaid,
    'transaction_code' => $order['transaction_code'] ?? null,
    'paid_at' => $order['paid_at'] ?? null,
    'grand_total' => (float)$order['grand_total']
]);
