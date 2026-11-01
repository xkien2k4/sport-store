<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Xóa danh mục
if (isset($_GET['action']) && $_GET['action'] === 'delete') {
    $delId = (int)$_GET['id'];
    $conn->prepare("DELETE FROM categories WHERE id = ?")->execute([$delId]);
    setFlash('warning', 'Đã xóa danh mục thành công!');
    redirect(ADMIN_URL . '/categories.php');
}

// Thêm / Sửa danh mục
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = sanitize($_POST['name'] ?? '');
    $slug = createSlug($name);
    $desc = sanitize($_POST['description'] ?? '');
    $order = (int)($_POST['display_order'] ?? 0);

    if (isset($_POST['category_id']) && !empty($_POST['category_id'])) {
        $up = $conn->prepare("UPDATE categories SET name = ?, slug = ?, description = ?, display_order = ? WHERE id = ?");
        $up->execute([$name, $slug, $desc, $order, (int)$_POST['category_id']]);
        setFlash('success', 'Đã cập nhật danh mục thành công!');
    } else {
        $ins = $conn->prepare("INSERT INTO categories (name, slug, description, display_order, status) VALUES (?, ?, ?, ?, 1)");
        $ins->execute([$name, $slug, $desc, $order]);
        setFlash('success', 'Đã thêm mới danh mục thành công!');
    }
    redirect(ADMIN_URL . '/categories.php');
}

$editCat = null;
if (isset($_GET['edit'])) {
    $eStmt = $conn->prepare("SELECT * FROM categories WHERE id = ?");
    $eStmt->execute([(int)$_GET['edit']]);
    $editCat = $eStmt->fetch();
}

$catsStmt = $conn->query("
    SELECT c.*, COUNT(p.id) as product_count 
    FROM categories c 
    LEFT JOIN products p ON c.id = p.category_id 
    GROUP BY c.id 
    ORDER BY c.display_order ASC
");
$categories = $catsStmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Danh Mục – SPORT STORE ADMIN</title>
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
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/orders.php"><i class="bi bi-cart-check me-2"></i> Quản Lý Đơn Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/products.php"><i class="bi bi-box-seam me-2"></i> Quản Lý Sản Phẩm</a></li>
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/categories.php"><i class="bi bi-grid me-2"></i> Quản Lý Danh Mục</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/customers.php"><i class="bi bi-people me-2"></i> Quản Lý Khách Hàng</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/coupons.php"><i class="bi bi-ticket-perforated me-2"></i> Khuyến Mãi / Voucher</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reviews.php"><i class="bi bi-star me-2"></i> Quản Lý Đánh Giá</a></li>
                <li class="nav-item"><a class="nav-link" href="<?= ADMIN_URL ?>/reports.php"><i class="bi bi-bar-chart me-2"></i> Báo Cáo Doanh Thu</a></li>
            </ul>
        </div>

        <div class="col-md-9 col-lg-10 p-4">
            <?php displayFlash(); ?>
            <div class="row g-4">
                <div class="col-md-4">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <h5 class="fw-bold mb-3"><?= $editCat ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới' ?></h5>
                        <form action="<?= ADMIN_URL ?>/categories.php" method="POST">
                            <?php if ($editCat): ?>
                                <input type="hidden" name="category_id" value="<?= $editCat['id'] ?>">
                            <?php endif; ?>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Tên danh mục <span class="text-danger">*</span></label>
                                <input type="text" name="name" class="form-control" required value="<?= htmlspecialchars($editCat['name'] ?? '') ?>" placeholder="VD: Găng Tay Thủ Môn">
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Thứ tự hiển thị</label>
                                <input type="number" name="display_order" class="form-control" value="<?= $editCat['display_order'] ?? 1 ?>">
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Mô tả ngắn</label>
                                <textarea name="description" class="form-control" rows="2"><?= htmlspecialchars($editCat['description'] ?? '') ?></textarea>
                            </div>
                            <button type="submit" class="btn btn-danger btn-sm w-100 fw-bold">
                                <?= $editCat ? 'Cập Nhật' : 'Thêm Mới' ?>
                            </button>
                        </form>
                    </div>
                </div>

                <div class="col-md-8">
                    <div class="card border-0 shadow-sm p-4 bg-white">
                        <h5 class="fw-bold mb-3">Danh Mục Thể Thao Hiện Có (<?= count($categories) ?>)</h5>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle small">
                                <thead class="table-light">
                                    <tr>
                                        <th>Thứ tự</th>
                                        <th>Tên danh mục</th>
                                        <th>Slug</th>
                                        <th>Số sản phẩm</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($categories as $c): ?>
                                        <tr>
                                            <td class="fw-bold"><?= $c['display_order'] ?></td>
                                            <td class="fw-semibold text-danger"><?= htmlspecialchars($c['name']) ?></td>
                                            <td class="text-muted font-monospace"><?= htmlspecialchars($c['slug']) ?></td>
                                            <td><span class="badge bg-secondary"><?= $c['product_count'] ?></span></td>
                                            <td>
                                                <a href="<?= ADMIN_URL ?>/categories.php?edit=<?= $c['id'] ?>" class="btn btn-sm btn-outline-primary py-0 px-2">Sửa</a>
                                                <a href="<?= ADMIN_URL ?>/categories.php?action=delete&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="return confirm('Xóa danh mục này có thể ảnh hưởng đến sản phẩm thuộc nó?');">Xóa</a>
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
