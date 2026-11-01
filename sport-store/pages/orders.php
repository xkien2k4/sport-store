<?php
requireLogin();
$conn = getDBConnection();
$userId = $_SESSION['user_id'];

// Xử lý hủy đơn nếu trạng thái là pending
if (isset($_POST['action']) && $_POST['action'] === 'cancel_order') {
    $orderId = (int)($_POST['order_id'] ?? 0);
    $checkStmt = $conn->prepare("SELECT order_status FROM orders WHERE id = ? AND user_id = ?");
    $checkStmt->execute([$orderId, $userId]);
    $st = $checkStmt->fetchColumn();

    if ($st === 'pending') {
        $cancelStmt = $conn->prepare("UPDATE orders SET order_status = 'cancelled' WHERE id = ?");
        $cancelStmt->execute([$orderId]);
        setFlash('success', 'Đơn hàng đã được hủy thành công.');
    } else {
        setFlash('danger', 'Đơn hàng đã qua khâu xác nhận/chuẩn bị, không thể tự hủy.');
    }
    redirect(SITE_URL . '/index.php?page=orders');
}

// Lấy danh sách đơn hàng của người dùng
$stmt = $conn->prepare("
    SELECT o.*, COUNT(oi.id) as total_items 
    FROM orders o 
    LEFT JOIN order_items oi ON o.id = oi.order_id 
    WHERE o.user_id = ? 
    GROUP BY o.id 
    ORDER BY o.id DESC
");
$stmt->execute([$userId]);
$orders = $stmt->fetchAll();

$pageTitle = 'Lịch Sử Đơn Hàng Của Tôi – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-4">
    <h3 class="fw-bold mb-4 text-uppercase"><i class="bi bi-clock-history text-danger me-2"></i>Lịch Sử Mua Hàng</h3>

    <?php if (empty($orders)): ?>
        <div class="card p-5 text-center bg-white border-0 shadow-sm">
            <div class="display-3 text-muted mb-3"><i class="bi bi-receipt"></i></div>
            <h5 class="fw-bold">Bạn chưa có đơn hàng nào!</h5>
            <p class="text-muted">Khám phá hàng trăm sản phẩm thể thao và đặt đơn hàng đầu tiên của bạn ngay.</p>
            <div>
                <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-danger">Mua sắm ngay</a>
            </div>
        </div>
    <?php else: ?>
        <div class="card border-0 shadow-sm bg-white p-3">
            <div class="table-responsive">
                <table class="table table-hover align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Mã đơn</th>
                            <th>Ngày đặt</th>
                            <th>Người nhận</th>
                            <th>Tổng tiền</th>
                            <th>Thanh toán</th>
                            <th>Trạng thái</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($orders as $o): ?>
                            <tr>
                                <td class="fw-bold text-danger font-monospace"><?= htmlspecialchars($o['order_code']) ?></td>
                                <td class="small text-muted"><?= date('d/m/Y H:i', strtotime($o['created_at'])) ?></td>
                                <td>
                                    <div class="fw-semibold small"><?= htmlspecialchars($o['customer_name']) ?></div>
                                    <small class="text-muted"><?= htmlspecialchars($o['customer_phone']) ?></small>
                                </td>
                                <td class="fw-bold text-danger"><?= formatPrice($o['grand_total']) ?></td>
                                <td>
                                    <span class="badge bg-secondary"><?= strtoupper($o['payment_method']) ?></span>
                                </td>
                                <td><?= getOrderStatusBadge($o['order_status']) ?></td>
                                <td>
                                    <?php if ($o['order_status'] === 'pending'): ?>
                                        <form action="<?= SITE_URL ?>/index.php?page=orders" method="POST" class="d-inline" onsubmit="return confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?');">
                                            <input type="hidden" name="action" value="cancel_order">
                                            <input type="hidden" name="order_id" value="<?= $o['id'] ?>">
                                            <button type="submit" class="btn btn-outline-danger btn-sm py-1 px-2">Hủy đơn</button>
                                        </form>
                                    <?php else: ?>
                                        <span class="text-muted small">-</span>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    <?php endif; ?>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
