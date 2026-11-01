<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Xóa voucher
if (isset($_GET['action']) && $_GET['action'] === 'delete') {
    $delId = (int)$_GET['id'];
    $conn->prepare("DELETE FROM coupons WHERE id = ?")->execute([$delId]);
    setFlash('warning', 'Đã xóa mã voucher!');
    redirect(ADMIN_URL . '/coupons.php');
}

// Thêm voucher mới
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $code = strtoupper(trim(sanitize($_POST['code'] ?? '')));
    $type = sanitize($_POST['discount_type'] ?? 'percentage');
    $val = (float)$_POST['discount_value'];
    $min = (float)($_POST['min_order_amount'] ?? 0);
    $limit = (int)($_POST['usage_limit'] ?? 100);
    $start = $_POST['start_date'] ?? date('Y-m-d H:i:s');
    $end = $_POST['end_date'] ?? date('Y-m-d 23:59:59', strtotime('+1 year'));

    $ins = $conn->prepare("
        INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, usage_limit, start_date, end_date, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    ");
    $ins->execute([$code, $type, $val, $min, $limit, $start, $end]);
    setFlash('success', 'Tạo mã giảm giá mới thành công!');
    redirect(ADMIN_URL . '/coupons.php');
}

$coupons = $conn->query("SELECT * FROM coupons ORDER BY id DESC")->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Khuyến Mãi & Voucher – SPORT STORE ADMIN</title>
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
        <div class="col-md-3 col-lg-2 sidebar p-3 d-flex flex-column text-white">
            <a href="<?= ADMIN_URL ?>" class="text-white text-decoration-none mb-4 d-flex align-items-center gap-2">
                <span class="sport-logo-text"><span class="text-danger">SPORT</span>ADMIN</span>
            </a>
            <ul class="nav flex-column gap-1 mb-auto">
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>"><i class="bi bi-speedometer2 me-2"></i> Tổng Quan</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/orders.php"><i class="bi bi-cart-check me-2"></i> Quản Lý Đơn Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/products.php"><i class="bi bi-box-seam me-2"></i> Quản Lý Sản Phẩm</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/categories.php"><i class="bi bi-grid me-2"></i> Quản Lý Danh Mục</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/customers.php"><i class="bi bi-people me-2"></i> Quản Lý Khách Hàng</a></li>
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
        </div>

        <div class="col-md-9 col-lg-10 p-4">
            <?php displayFlash(); ?>
            <div class="row g-4">
                <div class="col-md-4">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <h5 class="fw-bold mb-3">Tạo Mã Giảm Giá Mới</h5>
                        <form action="<?= ADMIN_URL ?>/coupons.php" method="POST">
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Mã Code <span class="text-danger">*</span></label>
                                <input type="text" name="code" class="form-control text-uppercase" required placeholder="VD: TET2025">
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Loại giảm giá</label>
                                <select name="discount_type" class="form-select">
                                    <option value="percentage">Theo % (phần trăm)</option>
                                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Giá trị giảm <span class="text-danger">*</span></label>
                                <input type="number" name="discount_value" class="form-control" required placeholder="VD: 10 hoặc 50000">
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Đơn tối thiểu (VNĐ)</label>
                                <input type="number" name="min_order_amount" class="form-control" value="0">
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Giới hạn số lượt dùng</label>
                                <input type="number" name="usage_limit" class="form-control" value="100">
                            </div>
                            <button type="submit" class="btn btn-danger btn-sm w-100 fw-bold">Tạo Voucher</button>
                        </form>
                    </div>
                </div>

                <div class="col-md-8">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <h5 class="fw-bold mb-3">Danh Sách Voucher (<?= count($coupons) ?>)</h5>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle small">
                                <thead class="table-light">
                                    <tr>
                                        <th>Mã code</th>
                                        <th>Mức giảm</th>
                                        <th>Đơn tối thiểu</th>
                                        <th>Đã dùng</th>
                                        <th>Hạn dùng</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($coupons as $cp): ?>
                                        <tr>
                                            <td class="fw-bold text-danger font-monospace"><?= htmlspecialchars($cp['code']) ?></td>
                                            <td class="fw-bold">
                                                <?= $cp['discount_type'] === 'percentage' ? $cp['discount_value'] . '%' : formatPrice($cp['discount_value']) ?>
                                            </td>
                                            <td><?= formatPrice($cp['min_order_amount']) ?></td>
                                            <td><?= $cp['used_count'] ?> / <?= $cp['usage_limit'] ?></td>
                                            <td class="small text-muted"><?= date('d/m/Y', strtotime($cp['end_date'])) ?></td>
                                            <td>
                                                <a href="<?= ADMIN_URL ?>/coupons.php?action=delete&id=<?= $cp['id'] ?>" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="return confirm('Xóa mã voucher này?');">Xóa</a>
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
    </div>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
