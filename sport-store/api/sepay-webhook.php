<?php
/**
 * SPORT STORE - ENDPOINT TIẾP NHẬN WEBHOOK TỰ ĐỘNG TỪ SEPAY (sepay.vn)
 * Xử lý khi khách hàng chuyển khoản thành công tới MB Bank 0036218092005
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/sepay.php';
require_once __DIR__ . '/../includes/functions.php';

// Chỉ chấp nhận phương thức POST từ SePay
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
    exit;
}

// 1. Kiểm tra xác thực API Key từ Header SePay (Nếu có cấu hình)
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
$apiKey = defined('SEPAY_API_KEY') ? SEPAY_API_KEY : '';

// Nếu bạn đã điền SEPAY_API_KEY thực tế trên SePay, hệ thống sẽ xác thực
if (!empty($apiKey) && $apiKey !== 'YOUR_SEPAY_API_KEY_HERE') {
    $expectedAuth = 'Apikey ' . $apiKey;
    if ($authHeader !== $expectedAuth && $authHeader !== $apiKey) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized: Invalid SePay API Key']);
        exit;
    }
}

// 2. Đọc dữ liệu JSON gửi từ SePay
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (empty($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Dữ liệu webhook rỗng hoặc không đúng định dạng JSON']);
    exit;
}

/**
 * Cấu trúc dữ liệu mẫu SePay gửi về:
 * - gateway: "MBBank"
 * - accountNumber: "0036218092005"
 * - transferType: "in" (tiền vào)
 * - transferAmount: 450000
 * - content: "SPORT DH2025001"
 * - referenceCode: "FT25123456"
 * - transactionDate: "2025-05-15 14:30:00"
 */

// Chỉ xử lý giao dịch tiền vào (transferType = "in")
if (isset($data['transferType']) && $data['transferType'] !== 'in') {
    echo json_encode(['success' => true, 'message' => 'Bỏ qua giao dịch tiền ra']);
    exit;
}

$content = $data['content'] ?? '';
$transferAmount = (float)($data['transferAmount'] ?? 0);
$referenceCode = $data['referenceCode'] ?? ('SEPAY_' . time());
$accountNumber = $data['accountNumber'] ?? '';

// Kiểm tra xem giao dịch có gửi đúng STK MB Bank của shop không
if (!empty($accountNumber) && defined('SEPAY_ACCOUNT_NUMBER') && $accountNumber !== SEPAY_ACCOUNT_NUMBER) {
    echo json_encode(['success' => false, 'message' => 'Số tài khoản nhận không khớp']);
    exit;
}

// 3. Tách mã đơn hàng từ nội dung chuyển tiền bằng Regex
// Ví dụ nội dung: "SPORT DH2025001" hoặc "SPORT SP123456" hoặc "DH2025001"
$orderCode = null;
if (preg_match('/(?:SPORT\s*|SP\s*|DH\s*)([A-Z0-9]+)/i', $content, $matches)) {
    // Thử ghép lại tiền tố nếu mã đơn hàng dạng SP... hoặc DH...
    $extracted = strtoupper($matches[1]);
    if (strpos($extracted, 'SP') === 0 || strpos($extracted, 'DH') === 0) {
        $orderCode = $extracted;
    } else {
        $orderCode = 'SP' . $extracted;
    }
}

// Tìm đơn hàng trong cơ sở dữ liệu MySQL
$conn = getDBConnection();

$order = null;
if ($orderCode) {
    $stmt = $conn->prepare("SELECT * FROM orders WHERE order_code = ?");
    $stmt->execute([$orderCode]);
    $order = $stmt->fetch();
}

// Nếu chưa tìm thấy, quét toàn bộ mã đơn hàng còn đang 'pending' có trong chuỗi content
if (!$order) {
    $pendingStmt = $conn->query("SELECT id, order_code, grand_total, order_status FROM orders WHERE order_status = 'pending'");
    $pendingOrders = $pendingStmt->fetchAll();
    foreach ($pendingOrders as $po) {
        if (stripos($content, $po['order_code']) !== false) {
            $order = $po;
            $orderCode = $po['order_code'];
            break;
        }
    }
}

if (!$order) {
    // Không tìm thấy đơn hàng tương ứng, ghi log lại để đối soát thủ công
    echo json_encode([
        'success' => false,
        'message' => 'Không tìm thấy đơn hàng khớp với nội dung chuyển khoản: ' . $content
    ]);
    exit;
}

// 4. Kiểm tra số tiền chuyển có đủ với tổng đơn hàng không
if ($transferAmount < (float)$order['grand_total']) {
    echo json_encode([
        'success' => false,
        'message' => "Số tiền nhận ({$transferAmount}) ít hơn giá trị đơn hàng ({$order['grand_total']})"
    ]);
    exit;
}

// 5. Cập nhật trạng thái đơn hàng sang "confirmed" (Đã xác nhận) hoặc "processing" (Đang chuẩn bị)
try {
    $conn->beginTransaction();

    // Cập nhật đơn hàng
    $updateOrder = $conn->prepare("
        UPDATE orders 
        SET order_status = 'confirmed', updated_at = NOW() 
        WHERE id = ?
    ");
    $updateOrder->execute([$order['id']]);

    // Cập nhật bảng payments sang 'paid'
    $updatePayment = $conn->prepare("
        UPDATE payments 
        SET payment_status = 'paid', transaction_code = ?, paid_at = NOW() 
        WHERE order_id = ?
    ");
    $updatePayment->execute([$referenceCode, $order['id']]);

    // Nếu đơn hàng chưa có bản ghi thanh toán, tạo mới
    if ($updatePayment->rowCount() === 0) {
        $insPayment = $conn->prepare("
            INSERT INTO payments (order_id, payment_method, transaction_code, amount, payment_status, paid_at) 
            VALUES (?, 'bank_transfer', ?, ?, 'paid', NOW())
        ");
        $insPayment->execute([$order['id'], $referenceCode, $transferAmount]);
    }

    $conn->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Xác nhận thanh toán tự động thành công qua SePay!',
        'order_code' => $order['order_code'],
        'amount' => $transferAmount,
        'transaction_code' => $referenceCode
    ]);

} catch (Exception $e) {
    $conn->rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Lỗi cập nhật CSDL: ' . $e->getMessage()
    ]);
}
