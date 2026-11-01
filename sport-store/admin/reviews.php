<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Xóa hoặc Ẩn đánh giá
if (isset($_GET['action']) && isset($_GET['id'])) {
    $rId = (int)$_GET['id'];
    $act = $_GET['action'];
    if ($act === 'delete') {
        $conn->prepare("DELETE FROM reviews WHERE id = ?")->execute([$rId]);
        setFlash('warning', 'Đã xóa bình luận đánh giá.');
    } elseif ($act === 'hide') {
        $conn->prepare("UPDATE reviews SET status = 'hidden' WHERE id = ?")->execute([$rId]);
        setFlash('info', 'Đã ẩn bình luận đánh giá khỏi trang sản phẩm.');
    } elseif ($act === 'approve') {
        $conn->prepare("UPDATE reviews SET status = 'approved' WHERE id = ?")->execute([$rId]);
        setFlash('success', 'Đã duyệt hiển thị đánh giá.');
    }
    redirect(ADMIN_URL . '/reviews.php');
}

$revStmt = $conn->query("
    SELECT r.*, p.name as product_name, p.thumbnail, u.fullname, u.email 
    FROM reviews r 
    JOIN products p ON r.product_id = p.id 
    JOIN users u ON r.user_id = u.id 
    ORDER BY r.id DESC
");
$reviews = $revStmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Đánh Giá – SPORT STORE ADMIN</title>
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
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
        </div>

        <div class="col-md-9 col-lg-10 p-4">
            <?php displayFlash(); ?>
            <div class="card border-0 shadow-sm p-4 bg-white">
                <h4 class="fw-bold mb-3">Quản Lý Đánh Giá & Nhận Xét (<?= count($reviews) ?>)</h4>
                <div class="table-responsive">
                    <table class="table table-hover align-middle small">
                        <thead class="table-light">
                            <tr>
                                <th>Sản phẩm</th>
                                <th>Khách hàng</th>
                                <th>Đánh giá</th>
                                <th>Nội dung nhận xét</th>
                                <th>Thời gian</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($reviews as $rv): ?>
                                <tr>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <img src="<?= htmlspecialchars($rv['thumbnail']) ?>" class="rounded" style="width: 35px; height: 35px; object-fit: cover;">
                                            <span class="fw-semibold text-truncate" style="max-width: 140px;"><?= htmlspecialchars($rv['product_name']) ?></span>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="fw-bold"><?= htmlspecialchars($rv['fullname']) ?></div>
                                        <small class="text-muted"><?= htmlspecialchars($rv['email']) ?></small>
                                    </td>
                                    <td>
                                        <span class="text-warning fw-bold">
                                            <?= str_repeat('★', $rv['rating']) ?>
                                        </span>
                                    </td>
                                    <td style="max-width: 250px;"><?= htmlspecialchars($rv['comment']) ?></td>
                                    <td class="text-muted"><?= date('d/m/Y H:i', strtotime($rv['created_at'])) ?></td>
                                    <td>
                                        <span class="badge <?= $rv['status'] === 'approved' ? 'bg-success' : 'bg-secondary' ?>">
                                            <?= $rv['status'] === 'approved' ? 'Hiển thị' : 'Đã ẩn' ?>
                                        </span>
                                    </td>
                                    <td>
                                        <?php if ($rv['status'] === 'approved'): ?>
                                            <a href="<?= ADMIN_URL ?>/reviews.php?action=hide&id=<?= $rv['id'] ?>" class="btn btn-sm btn-outline-warning py-0 px-2 me-1">Ẩn</a>
                                        <?php else: ?>
                                            <a href="<?= ADMIN_URL ?>/reviews.php?action=approve&id=<?= $rv['id'] ?>" class="btn btn-sm btn-outline-success py-0 px-2 me-1">Hiện</a>
                                        <?php endif; ?>
                                        <a href="<?= ADMIN_URL ?>/reviews.php?action=delete&id=<?= $rv['id'] ?>" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="return confirm('Xóa vĩnh viễn đánh giá này?');">Xóa</a>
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
