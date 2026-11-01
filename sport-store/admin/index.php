<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Số liệu tổng quan KPI
$revenueTotal = $conn->query("SELECT SUM(grand_total) FROM orders WHERE order_status != 'cancelled'")->fetchColumn() ?: 0;
$orderTotal = $conn->query("SELECT COUNT(*) FROM orders")->fetchColumn() ?: 0;
$productTotal = $conn->query("SELECT COUNT(*) FROM products")->fetchColumn() ?: 0;
$customerTotal = $conn->query("SELECT COUNT(*) FROM users WHERE role = 'customer'")->fetchColumn() ?: 0;
$pendingOrders = $conn->query("SELECT COUNT(*) FROM orders WHERE order_status = 'pending'")->fetchColumn() ?: 0;
$lowStockCount = $conn->query("SELECT COUNT(*) FROM products WHERE stock_quantity <= 10 AND status = 'active'")->fetchColumn() ?: 0;

// Đơn hàng mới nhất
$recentOrdersStmt = $conn->query("SELECT * FROM orders ORDER BY id DESC LIMIT 5");
$recentOrders = $recentOrdersStmt->fetchAll();

// Sản phẩm sắp hết hàng
$lowStockStmt = $conn->query("SELECT id, name, sku, stock_quantity, thumbnail FROM products WHERE stock_quantity <= 10 AND status = 'active' LIMIT 5");
$lowStockProducts = $lowStockStmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard – SPORT STORE</title>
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
        <!-- Sidebar quản trị -->
        <div class="col-md-3 col-lg-2 sidebar p-3 d-flex flex-column text-white">
            <a href="<?= ADMIN_URL ?>" class="text-white text-decoration-none mb-4 d-flex align-items-center gap-2">
                <span class="sport-logo-text"><span class="text-danger">SPORT</span>ADMIN</span>
            </a>

            <ul class="nav flex-column gap-1 mb-auto">
                <li class="nav-item">
                    <a class="nav-link active" href="<?= ADMIN_URL ?>"><i class="bi bi-speedometer2 me-2"></i> Tổng Quan</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/orders.php"><i class="bi bi-cart-check me-2"></i> Quản Lý Đơn Hàng</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/products.php"><i class="bi bi-box-seam me-2"></i> Quản Lý Sản Phẩm</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/categories.php"><i class="bi bi-grid me-2"></i> Quản Lý Danh Mục</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/customers.php"><i class="bi bi-people me-2"></i> Quản Lý Khách Hàng</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a>
                </li>
            </ul>

            <hr class="border-secondary">
            <div class="d-flex flex-column gap-2 small">
                <a href="<?= SITE_URL ?>" target="_blank" class="text-light text-decoration-none"><i class="bi bi-box-arrow-up-right me-2"></i>Xem Website Khách</a>
                <a href="<?= SITE_URL ?>/index.php?page=logout" class="text-danger text-decoration-none fw-bold"><i class="bi bi-box-arrow-right me-2"></i>Đăng Xuất</a>
            </div>
        </div>

        <!-- Nội dung chính Dashboard -->
        <div class="col-md-9 col-lg-10 p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 class="fw-bold mb-0">Bảng Điều Khiển Quản Trị</h3>
                    <small class="text-muted">Chào mừng trở lại, <?= htmlspecialchars($_SESSION['user_fullname'] ?? 'Admin') ?>!</small>
                </div>
                <div>
                    <span class="badge bg-danger p-2"><i class="bi bi-circle-fill text-white me-1 small"></i> Máy chủ Apache/MySQL: Online</span>
                </div>
            </div>

            <!-- 6 Khối Thống Kê KPI -->
            <div class="row g-3 mb-4">
                <div class="col-sm-6 col-lg-3">
                    <div class="card border-0 shadow-sm p-3 bg-white">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <small class="text-muted fw-bold text-uppercase">Tổng Doanh Thu</small>
                                <h4 class="fw-bold text-danger mb-0 mt-1"><?= formatPrice($revenueTotal) ?></h4>
                            </div>
                            <div class="p-3 bg-danger-subtle text-danger rounded-circle"><i class="bi bi-currency-dollar fs-4"></i></div>
                        </div>
                    </div>
                </div>

                <div class="col-sm-6 col-lg-3">
                    <div class="card border-0 shadow-sm p-3 bg-white">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <small class="text-muted fw-bold text-uppercase">Tổng Đơn Hàng</small>
                                <h4 class="fw-bold text-dark mb-0 mt-1"><?= number_format($orderTotal) ?></h4>
                            </div>
                            <div class="p-3 bg-primary-subtle text-primary rounded-circle"><i class="bi bi-cart3 fs-4"></i></div>
                        </div>
                    </div>
                </div>

                <div class="col-sm-6 col-lg-3">
                    <div class="card border-0 shadow-sm p-3 bg-white">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <small class="text-muted fw-bold text-uppercase">Chờ Xác Nhận</small>
                                <h4 class="fw-bold text-warning mb-0 mt-1"><?= $pendingOrders ?></h4>
                            </div>
                            <div class="p-3 bg-warning-subtle text-warning rounded-circle"><i class="bi bi-clock fs-4"></i></div>
                        </div>
                    </div>
                </div>

                <div class="col-sm-6 col-lg-3">
                    <div class="card border-0 shadow-sm p-3 bg-white">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <small class="text-muted fw-bold text-uppercase">Sản Phẩm Kinh Doanh</small>
                                <h4 class="fw-bold text-success mb-0 mt-1"><?= $productTotal ?></h4>
                            </div>
                            <div class="p-3 bg-success-subtle text-success rounded-circle"><i class="bi bi-box-seam fs-4"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <!-- Đơn hàng mới nhất -->
                <div class="col-lg-8">
                    <div class="card border-0 shadow-sm bg-white p-3">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="fw-bold mb-0"><i class="bi bi-receipt me-2 text-danger"></i>Đơn Hàng Gần Đây</h5>
                            <a href="<?= ADMIN_URL ?>/orders.php" class="btn btn-outline-danger btn-sm">Xem tất cả</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle small">
                                <thead class="table-light">
                                    <tr>
                                        <th>Mã đơn</th>
                                        <th>Khách hàng</th>
                                        <th>Tổng tiền</th>
                                        <th>Thanh toán</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($recentOrders as $ro): ?>
                                        <tr>
                                            <td class="fw-bold text-danger font-monospace"><?= htmlspecialchars($ro['order_code']) ?></td>
                                            <td><?= htmlspecialchars($ro['customer_name']) ?></td>
                                            <td class="fw-bold"><?= formatPrice($ro['grand_total']) ?></td>
                                            <td><span class="badge bg-secondary"><?= strtoupper($ro['payment_method']) ?></span></td>
                                            <td><?= getOrderStatusBadge($ro['order_status']) ?></td>
                                            <td>
                                                <a href="<?= ADMIN_URL ?>/orders.php?id=<?= $ro['id'] ?>" class="btn btn-light btn-sm border">
                                                    Chi tiết
                                                </a>
                                            </td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Cảnh báo tồn kho ít -->
                <div class="col-lg-4">
                    <div class="card border-0 shadow-sm bg-white p-3">
                        <h5 class="fw-bold mb-3 text-warning"><i class="bi bi-exclamation-triangle-fill me-2"></i>Cảnh Báo Tồn Kho Ít</h5>
                        <?php if (empty($lowStockProducts)): ?>
                            <p class="text-muted small">Tất cả sản phẩm hiện đều còn đủ số lượng trong kho.</p>
                        <?php else: ?>
                            <div class="d-flex flex-column gap-3">
                                <?php foreach ($lowStockProducts as $lsp): ?>
                                    <div class="d-flex align-items-center justify-content-between border-bottom pb-2">
                                        <div class="d-flex align-items-center gap-2">
                                            <img src="<?= htmlspecialchars($lsp['thumbnail']) ?>" class="rounded" style="width: 40px; height: 40px; object-fit: cover;">
                                            <div>
                                                <div class="fw-semibold small text-truncate" style="max-width: 140px;"><?= htmlspecialchars($lsp['name']) ?></div>
                                                <small class="text-muted"><?= htmlspecialchars($lsp['sku']) ?></small>
                                            </div>
                                        </div>
                                        <span class="badge bg-danger rounded-pill">Còn <?= $lsp['stock_quantity'] ?></span>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
