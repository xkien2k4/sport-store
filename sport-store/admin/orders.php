<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Cập nhật trạng thái đơn hàng
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_status') {
    $orderId = (int)$_POST['order_id'];
    $newStatus = sanitize($_POST['order_status']);
    
    $up = $conn->prepare("UPDATE orders SET order_status = ? WHERE id = ?");
    $up->execute([$newStatus, $orderId]);
    setFlash('success', 'Trạng thái đơn hàng #' . $orderId . ' đã được cập nhật thành công.');
    redirect(ADMIN_URL . '/orders.php' . (isset($_GET['id']) ? '?id=' . $orderId : ''));
}

// Xem chi tiết một đơn hàng cụ thể
$detailOrder = null;
$detailItems = [];
if (isset($_GET['id'])) {
    $detailId = (int)$_GET['id'];
    $dStmt = $conn->prepare("SELECT * FROM orders WHERE id = ?");
    $dStmt->execute([$detailId]);
    $detailOrder = $dStmt->fetch();

    if ($detailOrder) {
        $iStmt = $conn->prepare("SELECT * FROM order_items WHERE order_id = ?");
        $iStmt->execute([$detailId]);
        $detailItems = $iStmt->fetchAll();
    }
}

// Lọc danh sách đơn hàng
$filterStatus = $_GET['status'] ?? '';
$search = trim($_GET['search'] ?? '');

$where = ["1=1"];
$params = [];
if (!empty($filterStatus)) {
    $where[] = "order_status = ?";
    $params[] = $filterStatus;
}
if (!empty($search)) {
    $where[] = "(order_code LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
}
$whereSql = implode(" AND ", $where);

$ordersStmt = $conn->prepare("SELECT * FROM orders WHERE {$whereSql} ORDER BY id DESC");
$ordersStmt->execute($params);
$orders = $ordersStmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Đơn Hàng – SPORT STORE ADMIN</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <link rel="stylesheet" href="<?= SITE_URL ?>/assets/css/style.css">
    <style>
        .sidebar { min-height: 100vh; background-color: #111827; }
        .sidebar .nav-link { color: #9ca3af; padding: 12px 18px; border-radius: 6px; font-weight: 500; }
        .sidebar .nav-link:hover, .sidebar .nav-link.active { color: #fff; background-color: #dc2626; }
    </style>
</head>
<body class="bg-light">
<div class="container-fluid">
    <div class="row">
        <!-- Sidebar -->
        <div class="col-md-3 col-lg-2 sidebar p-3 d-flex flex-column text-white">
            <a href="<?= ADMIN_URL ?>" class="text-white text-decoration-none mb-4 d-flex align-items-center gap-2">
                <span class="sport-logo-text"><span class="text-danger">SPORT</span>ADMIN</span>
            </a>
            <ul class="nav flex-column gap-1 mb-auto">
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>"><i class="bi bi-speedometer2 me-2"></i> Tổng Quan</a></li>
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/orders.php"><i class="bi bi-cart-check me-2"></i> Quản Lý Đơn Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/products.php"><i class="bi bi-box-seam me-2"></i> Quản Lý Sản Phẩm</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/categories.php"><i class="bi bi-grid me-2"></i> Quản Lý Danh Mục</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/customers.php"><i class="bi bi-people me-2"></i> Quản Lý Khách Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
            <hr class="border-secondary">
            <a href="<?= SITE_URL ?>" target="_blank" class="text-light text-decoration-none small"><i class="bi bi-box-arrow-up-right me-2"></i>Xem Website</a>
        </div>

        <!-- Main Content -->
        <div class="col-md-9 col-lg-10 p-4">
            <?php displayFlash(); ?>

            <?php if ($detailOrder): ?>
                <!-- GIAO DIỆN XEM CHI TIẾT ĐƠN HÀNG -->
                <div class="card border-0 shadow-sm p-4 bg-white mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                        <h4 class="fw-bold mb-0">
                            Chi Tiết Đơn Hàng: <span class="text-danger font-monospace"><?= htmlspecialchars($detailOrder['order_code']) ?></span>
                        </h4>
                        <a href="<?= ADMIN_URL ?>/orders.php" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left me-1"></i> Quay lại</a>
                    </div>

                    <div class="row g-4 mb-4">
                        <div class="col-md-6">
                            <h6 class="fw-bold">Thông Tin Người Nhận</h6>
                            <ul class="list-unstyled small">
                                <li><strong>Họ tên:</strong> <?= htmlspecialchars($detailOrder['customer_name']) ?></li>
                                <li><strong>Điện thoại:</strong> <?= htmlspecialchars($detailOrder['customer_phone']) ?></li>
                                <li><strong>Email:</strong> <?= htmlspecialchars($detailOrder['customer_email']) ?></li>
                                <li><strong>Địa chỉ giao:</strong> <?= htmlspecialchars($detailOrder['shipping_address']) ?></li>
                                <li><strong>Ghi chú:</strong> <?= htmlspecialchars($detailOrder['note'] ?? 'Không có') ?></li>
                            </ul>
                        </div>
                        <div class="col-md-6 bg-light p-3 rounded border">
                            <h6 class="fw-bold">Cập Nhật Trạng Thái Đơn</h6>
                            <form action="<?= ADMIN_URL ?>/orders.php?id=<?= $detailOrder['id'] ?>" method="POST" class="d-flex gap-2 align-items-center">
                                <input type="hidden" name="action" value="update_status">
                                <input type="hidden" name="order_id" value="<?= $detailOrder['id'] ?>">
                                <select name="order_status" class="form-select form-select-sm">
                                    <option value="pending" <?= $detailOrder['order_status'] === 'pending' ? 'selected' : '' ?>>Chờ xác nhận</option>
                                    <option value="confirmed" <?= $detailOrder['order_status'] === 'confirmed' ? 'selected' : '' ?>>Đã xác nhận</option>
                                    <option value="processing" <?= $detailOrder['order_status'] === 'processing' ? 'selected' : '' ?>>Đang chuẩn bị</option>
                                    <option value="shipping" <?= $detailOrder['order_status'] === 'shipping' ? 'selected' : '' ?>>Đang giao hàng</option>
                                    <option value="delivered" <?= $detailOrder['order_status'] === 'delivered' ? 'selected' : '' ?>>Đã giao hàng</option>
                                    <option value="cancelled" <?= $detailOrder['order_status'] === 'cancelled' ? 'selected' : '' ?>>Đã hủy</option>
                                </select>
                                <button type="submit" class="btn btn-danger btn-sm text-nowrap">Lưu trạng thái</button>
                            </form>
                            <div class="mt-2 small text-muted">
                                Trạng thái hiện tại: <?= getOrderStatusBadge($detailOrder['order_status']) ?>
                            </div>
                        </div>
                    </div>

                    <h6 class="fw-bold mb-2">Danh Sách Mặt Hàng Đặt Mua</h6>
                    <div class="table-responsive">
                        <table class="table table-bordered align-middle small">
                            <thead class="table-light">
                                <tr>
                                    <th>Tên sản phẩm</th>
                                    <th>Phân loại</th>
                                    <th>Đơn giá</th>
                                    <th>Số lượng</th>
                                    <th>Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($detailItems as $di): ?>
                                    <tr>
                                        <td class="fw-bold"><?= htmlspecialchars($di['product_name']) ?></td>
                                        <td><?= htmlspecialchars($di['variant_info'] ?? '-') ?></td>
                                        <td><?= formatPrice($di['unit_price']) ?></td>
                                        <td class="text-center"><?= $di['quantity'] ?></td>
                                        <td class="fw-bold text-danger"><?= formatPrice($di['total_price']) ?></td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="4" class="text-end fw-bold">Tổng thanh toán:</td>
                                    <td class="fw-bold text-danger fs-6"><?= formatPrice($detailOrder['grand_total']) ?></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            <?php endif; ?>

            <!-- BẢNG DANH SÁCH ĐƠN HÀNG -->
            <div class="card border-0 shadow-sm p-4 bg-white">
                <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mb-3 gap-2">
                    <h4 class="fw-bold mb-0">Quản Lý Đơn Hàng (<?= count($orders) ?>)</h4>
                    <form action="<?= ADMIN_URL ?>/orders.php" method="GET" class="d-flex gap-2">
                        <input type="text" name="search" class="form-control form-control-sm" placeholder="Tìm mã đơn, tên, sđt..." value="<?= htmlspecialchars($search) ?>">
                        <select name="status" class="form-select form-select-sm" onchange="this.form.submit()">
                            <option value="">-- Tất cả trạng thái --</option>
                            <option value="pending" <?= $filterStatus === 'pending' ? 'selected' : '' ?>>Chờ xác nhận</option>
                            <option value="confirmed" <?= $filterStatus === 'confirmed' ? 'selected' : '' ?>>Đã xác nhận</option>
                            <option value="shipping" <?= $filterStatus === 'shipping' ? 'selected' : '' ?>>Đang giao hàng</option>
                            <option value="delivered" <?= $filterStatus === 'delivered' ? 'selected' : '' ?>>Đã giao hàng</option>
                            <option value="cancelled" <?= $filterStatus === 'cancelled' ? 'selected' : '' ?>>Đã hủy</option>
                        </select>
                        <button type="submit" class="btn btn-danger btn-sm">Tìm</button>
                    </form>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle small">
                        <thead class="table-light">
                            <tr>
                                <th>Mã đơn</th>
                                <th>Ngày đặt</th>
                                <th>Khách hàng</th>
                                <th>Số điện thoại</th>
                                <th>Tổng tiền</th>
                                <th>Thanh toán</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($orders as $ord): ?>
                                <tr>
                                    <td class="fw-bold text-danger font-monospace"><?= htmlspecialchars($ord['order_code']) ?></td>
                                    <td><?= date('d/m/Y H:i', strtotime($ord['created_at'])) ?></td>
                                    <td><?= htmlspecialchars($ord['customer_name']) ?></td>
                                    <td><?= htmlspecialchars($ord['customer_phone']) ?></td>
                                    <td class="fw-bold text-dark"><?= formatPrice($ord['grand_total']) ?></td>
                                    <td><span class="badge bg-secondary"><?= strtoupper($ord['payment_method']) ?></span></td>
                                    <td><?= getOrderStatusBadge($ord['order_status']) ?></td>
                                    <td>
                                        <div class="d-flex gap-1 align-items-center">
                                            <a href="<?= ADMIN_URL ?>/orders.php?id=<?= $ord['id'] ?>" class="btn btn-outline-secondary btn-sm py-1 px-2">
                                                Xem
                                            </a>
                                            <?php if (($ord['payment_method'] === 'bank_transfer' || $ord['payment_method'] === 'momo') && $ord['order_status'] === 'pending'): ?>
                                                <form method="POST" class="d-inline mb-0" onsubmit="return confirm('Xác nhận bạn đã kiểm tra số dư và nhận đủ tiền chuyển khoản cho đơn hàng này?');">
                                                    <input type="hidden" name="action" value="update_status">
                                                    <input type="hidden" name="order_id" value="<?= $ord['id'] ?>">
                                                    <input type="hidden" name="order_status" value="confirmed">
                                                    <button type="submit" class="btn btn-success btn-sm py-1 px-2 text-nowrap">
                                                        <i class="bi bi-check2-circle"></i> Duyệt đã nhận tiền
                                                    </button>
                                                </form>
                                            <?php endif; ?>
                                        </div>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
