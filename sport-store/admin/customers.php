<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Khóa hoặc mở khóa tài khoản
if (isset($_GET['action']) && isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    $act = $_GET['action'];
    if ($act === 'lock') {
        $conn->prepare("UPDATE users SET status = 'locked' WHERE id = ? AND role != 'admin'")->execute([$id]);
        setFlash('warning', 'Đã khóa tài khoản thành viên.');
    } elseif ($act === 'unlock') {
        $conn->prepare("UPDATE users SET status = 'active' WHERE id = ?")->execute([$id]);
        setFlash('success', 'Đã mở khóa tài khoản thành viên.');
    }
    redirect(ADMIN_URL . '/customers.php');
}

$search = trim($_GET['search'] ?? '');
$sql = "
    SELECT u.*, COUNT(o.id) as total_orders, COALESCE(SUM(o.grand_total), 0) as total_spent 
    FROM users u 
    LEFT JOIN orders o ON u.id = o.user_id 
    WHERE u.role = 'customer' " . (!empty($search) ? "AND (u.fullname LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)" : "") . "
    GROUP BY u.id 
    ORDER BY u.id DESC
";
$stmt = $conn->prepare($sql);
if (!empty($search)) {
    $stmt->execute(["%{$search}%", "%{$search}%", "%{$search}%"]);
} else {
    $stmt->execute();
}
$customers = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Khách Hàng – SPORT STORE ADMIN</title>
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
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/customers.php"><i class="bi bi-people me-2"></i> Quản Lý Khách Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
        </div>

        <div class="col-md-9 col-lg-10 p-4">
            <?php displayFlash(); ?>
            <div class="card border-0 shadow-sm p-4 bg-white">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h4 class="fw-bold mb-0">Danh Sách Khách Hàng (<?= count($customers) ?>)</h4>
                    <form action="<?= ADMIN_URL ?>/customers.php" method="GET" class="d-flex gap-2">
                        <input type="text" name="search" class="form-control form-control-sm" placeholder="Tìm tên, email, sđt..." value="<?= htmlspecialchars($search) ?>">
                        <button type="submit" class="btn btn-danger btn-sm">Tìm</button>
                    </form>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle small">
                        <thead class="table-light">
                            <tr>
                                <th>ID</th>
                                <th>Họ và tên</th>
                                <th>Email</th>
                                <th>Số điện thoại</th>
                                <th>Đơn hàng</th>
                                <th>Chi tiêu</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($customers as $c): ?>
                                <tr>
                                    <td>#<?= $c['id'] ?></td>
                                    <td class="fw-bold"><?= htmlspecialchars($c['fullname']) ?></td>
                                    <td><?= htmlspecialchars($c['email']) ?></td>
                                    <td><?= htmlspecialchars($c['phone'] ?? '-') ?></td>
                                    <td><span class="badge bg-secondary"><?= $c['total_orders'] ?></span></td>
                                    <td class="fw-bold text-danger"><?= formatPrice($c['total_spent']) ?></td>
                                    <td>
                                        <span class="badge <?= $c['status'] === 'active' ? 'bg-success' : 'bg-danger' ?>">
                                            <?= $c['status'] === 'active' ? 'Hoạt động' : 'Đã khóa' ?>
                                        </span>
                                    </td>
                                    <td>
                                        <?php if ($c['status'] === 'active'): ?>
                                            <a href="<?= ADMIN_URL ?>/customers.php?action=lock&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="return confirm('Bạn có chắc muốn khóa tài khoản này?');">Khóa</a>
                                        <?php else: ?>
                                            <a href="<?= ADMIN_URL ?>/customers.php?action=unlock&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-success py-0 px-2">Mở khóa</a>
                                        <?php endif; ?>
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
