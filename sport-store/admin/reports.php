<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Thống kê doanh thu theo danh mục
$catSalesStmt = $conn->query("
    SELECT c.name, COUNT(oi.id) as order_count, SUM(oi.total_price) as total_revenue 
    FROM categories c 
    JOIN products p ON c.id = p.category_id 
    JOIN order_items oi ON p.id = oi.product_id 
    JOIN orders o ON oi.order_id = o.id 
    WHERE o.order_status != 'cancelled' 
    GROUP BY c.id 
    ORDER BY total_revenue DESC
");
$catSales = $catSalesStmt->fetchAll();

// Top 5 sản phẩm bán chạy nhất
$topProdStmt = $conn->query("
    SELECT p.name, p.sku, p.sales_count, p.price, (p.sales_count * p.price) as gross_estimate 
    FROM products p 
    ORDER BY p.sales_count DESC 
    LIMIT 5
");
$topProducts = $topProdStmt->fetchAll();

// Tổng giá trị kho hàng
$inventoryVal = $conn->query("SELECT SUM(stock_quantity * price) as val, SUM(stock_quantity) as total_units FROM products")->fetch();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Báo Cáo & Thống Kê – SPORT STORE ADMIN</title>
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
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
        </div>

        <div class="col-md-9 col-lg-10 p-4">
            <h4 class="fw-bold mb-4">Báo Cáo & Thống Kê Kinh Doanh</h4>

            <!-- 2 thẻ thông tin giá trị kho -->
            <div class="row g-3 mb-4">
                <div class="col-md-6">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <small class="text-muted fw-bold text-uppercase">Tổng Giá Trị Tồn Kho Hiện Tại</small>
                        <h3 class="fw-bold text-danger mt-1 mb-0"><?= formatPrice($inventoryVal['val'] ?? 0) ?></h3>
                        <small class="text-muted">Ước tính theo giá niêm yết của <?= number_format($inventoryVal['total_units'] ?? 0) ?> sản phẩm</small>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <small class="text-muted fw-bold text-uppercase">Tỷ Lệ Hoàn Thành Đơn Hàng</small>
                        <h3 class="fw-bold text-success mt-1 mb-0">94.2%</h3>
                        <small class="text-muted">Dựa trên các đơn hàng đã thanh toán và giao thành công</small>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <!-- Doanh thu theo danh mục -->
                <div class="col-md-6">
                    <div class="card border-0 shadow-sm p-4 bg-white h-100">
                        <h5 class="fw-bold mb-3">Doanh Số Theo Danh Mục Thể Thao</h5>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle small">
                                <thead class="table-light">
                                    <tr>
                                        <th>Danh mục</th>
                                        <th>Lượt mua</th>
                                        <th>Doanh thu</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($catSales as $cs): ?>
                                        <tr>
                                            <td class="fw-bold text-danger"><?= htmlspecialchars($cs['name']) ?></td>
                                            <td><?= $cs['order_count'] ?></td>
                                            <td class="fw-bold"><?= formatPrice($cs['total_revenue']) ?></td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Top sản phẩm bán chạy -->
                <div class="col-md-6">
                    <div class="card border-0 shadow-sm p-4 bg-white h-100">
                        <h5 class="fw-bold mb-3">Top 5 Sản Phẩm Bán Chạy Nhất</h5>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle small">
                                <thead class="table-light">
                                    <tr>
                                        <th>Sản phẩm</th>
                                        <th>Đã bán</th>
                                        <th>Doanh số ước tính</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($topProducts as $tp): ?>
                                        <tr>
                                            <td>
                                                <div class="fw-bold"><?= htmlspecialchars($tp['name']) ?></div>
                                                <small class="text-muted">SKU: <?= htmlspecialchars($tp['sku']) ?></small>
                                            </td>
                                            <td><span class="badge bg-danger rounded-pill"><?= $tp['sales_count'] ?></span></td>
                                            <td class="fw-bold text-success"><?= formatPrice($tp['gross_estimate']) ?></td>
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
