<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$conn = getDBConnection();

// Xử lý Xóa sản phẩm
if (isset($_GET['action']) && $_GET['action'] === 'delete') {
    $delId = (int)$_GET['id'];
    $conn->prepare("DELETE FROM products WHERE id = ?")->execute([$delId]);
    setFlash('warning', 'Đã xóa sản phẩm thành công!');
    redirect(ADMIN_URL . '/products.php');
}

// Xử lý Thêm / Sửa sản phẩm
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $name = sanitize($_POST['name'] ?? '');
    $categoryId = (int)$_POST['category_id'];
    $brandId = !empty($_POST['brand_id']) ? (int)$_POST['brand_id'] : null;
    $sku = sanitize($_POST['sku'] ?? '');
    $price = (float)$_POST['price'];
    $salePrice = !empty($_POST['sale_price']) ? (float)$_POST['sale_price'] : null;
    $stock = (int)$_POST['stock_quantity'];
    $thumbnail = sanitize($_POST['thumbnail'] ?? '');
    $shortDesc = sanitize($_POST['short_description'] ?? '');
    $desc = sanitize($_POST['description'] ?? '');
    $slug = createSlug($name);

    if ($action === 'add') {
        $stmt = $conn->prepare("
            INSERT INTO products (name, slug, category_id, brand_id, sku, price, sale_price, stock_quantity, thumbnail, short_description, description, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmt->execute([$name, $slug, $categoryId, $brandId, $sku, $price, $salePrice, $stock, $thumbnail, $shortDesc, $desc]);
        setFlash('success', 'Thêm mới sản phẩm thành công!');
        redirect(ADMIN_URL . '/products.php');
    }

    if ($action === 'edit') {
        $editId = (int)$_POST['product_id'];
        $stmt = $conn->prepare("
            UPDATE products SET name = ?, slug = ?, category_id = ?, brand_id = ?, sku = ?, price = ?, sale_price = ?, stock_quantity = ?, thumbnail = ?, short_description = ?, description = ? 
            WHERE id = ?
        ");
        $stmt->execute([$name, $slug, $categoryId, $brandId, $sku, $price, $salePrice, $stock, $thumbnail, $shortDesc, $desc, $editId]);
        setFlash('success', 'Cập nhật thông tin sản phẩm thành công!');
        redirect(ADMIN_URL . '/products.php');
    }
}

// Lấy sản phẩm đang chỉnh sửa nếu có
$editProduct = null;
if (isset($_GET['edit'])) {
    $eStmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
    $eStmt->execute([(int)$_GET['edit']]);
    $editProduct = $eStmt->fetch();
}

// Lấy danh sách sản phẩm
$productsStmt = $conn->query("
    SELECT p.*, c.name as category_name, b.name as brand_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    LEFT JOIN brands b ON p.brand_id = b.id 
    ORDER BY p.id DESC
");
$products = $productsStmt->fetchAll();

$categories = $conn->query("SELECT id, name FROM categories WHERE status = 1")->fetchAll();
$brands = $conn->query("SELECT id, name FROM brands WHERE status = 1")->fetchAll();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Quản Lý Sản Phẩm – SPORT STORE ADMIN</title>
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
                <li class="nav-item"><a class="nav-link active" href="<?= ADMIN_URL ?>/products.php"><i class="bi bi-box-seam me-2"></i> Quản Lý Sản Phẩm</a></li>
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

            <!-- FORM THÊM HOẶC SỬA SẢN PHẨM -->
            <div class="card border-0 shadow-sm p-4 bg-white mb-4">
                <h5 class="fw-bold mb-3 border-bottom pb-2">
                    <?= $editProduct ? 'Chỉnh Sửa Sản Phẩm #' . $editProduct['id'] : 'Thêm Mới Sản Phẩm Thể Thao' ?>
                </h5>
                <form action="<?= ADMIN_URL ?>/products.php" method="POST">
                    <input type="hidden" name="action" value="<?= $editProduct ? 'edit' : 'add' ?>">
                    <?php if ($editProduct): ?>
                        <input type="hidden" name="product_id" value="<?= $editProduct['id'] ?>">
                    <?php endif; ?>

                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Tên sản phẩm <span class="text-danger">*</span></label>
                            <input type="text" name="name" class="form-control" required value="<?= htmlspecialchars($editProduct['name'] ?? '') ?>" placeholder="VD: Áo Đấu Real Madrid 24/25">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Danh mục <span class="text-danger">*</span></label>
                            <select name="category_id" class="form-select" required>
                                <?php foreach ($categories as $cat): ?>
                                    <option value="<?= $cat['id'] ?>" <?= ($editProduct && $editProduct['category_id'] == $cat['id']) ? 'selected' : '' ?>>
                                        <?= htmlspecialchars($cat['name']) ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Thương hiệu</label>
                            <select name="brand_id" class="form-select">
                                <option value="">-- Chọn thương hiệu --</option>
                                <?php foreach ($brands as $br): ?>
                                    <option value="<?= $br['id'] ?>" <?= ($editProduct && $editProduct['brand_id'] == $br['id']) ? 'selected' : '' ?>>
                                        <?= htmlspecialchars($br['name']) ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Mã SKU <span class="text-danger">*</span></label>
                            <input type="text" name="sku" class="form-control" required value="<?= htmlspecialchars($editProduct['sku'] ?? 'SP-'.time()) ?>">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Giá bán (VNĐ) <span class="text-danger">*</span></label>
                            <input type="number" name="price" class="form-control" required value="<?= $editProduct['price'] ?? '' ?>" placeholder="450000">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Giá khuyến mãi (VNĐ)</label>
                            <input type="number" name="sale_price" class="form-control" value="<?= $editProduct['sale_price'] ?? '' ?>" placeholder="380000">
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-bold">Số lượng tồn kho <span class="text-danger">*</span></label>
                            <input type="number" name="stock_quantity" class="form-control" required value="<?= $editProduct['stock_quantity'] ?? 50 ?>">
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">URL Hình ảnh thumbnail <span class="text-danger">*</span></label>
                            <input type="url" name="thumbnail" class="form-control" required value="<?= htmlspecialchars($editProduct['thumbnail'] ?? '') ?>" placeholder="https://images.unsplash.com/...">
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">Mô tả ngắn</label>
                            <textarea name="short_description" class="form-control" rows="2"><?= htmlspecialchars($editProduct['short_description'] ?? '') ?></textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">Mô tả chi tiết</label>
                            <textarea name="description" class="form-control" rows="4"><?= htmlspecialchars($editProduct['description'] ?? '') ?></textarea>
                        </div>
                    </div>

                    <div class="mt-3 d-flex gap-2">
                        <button type="submit" class="btn btn-danger px-4 fw-bold">
                            <?= $editProduct ? 'Cập Nhật Sản Phẩm' : 'Lưu Sản Phẩm Mới' ?>
                        </button>
                        <?php if ($editProduct): ?>
                            <a href="<?= ADMIN_URL ?>/products.php" class="btn btn-outline-secondary">Hủy bỏ</a>
                        <?php endif; ?>
                    </div>
                </form>
            </div>

            <!-- BẢNG DANH SÁCH SẢN PHẨM -->
            <div class="card border-0 shadow-sm p-4 bg-white">
                <h5 class="fw-bold mb-3">Tất Cả Sản Phẩm Trong Kho (<?= count($products) ?>)</h5>
                <div class="table-responsive">
                    <table class="table table-hover align-middle small">
                        <thead class="table-light">
                            <tr>
                                <th>Ảnh</th>
                                <th>Tên & SKU</th>
                                <th>Danh mục</th>
                                <th>Thương hiệu</th>
                                <th>Giá bán</th>
                                <th>Kho</th>
                                <th>Đã bán</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($products as $p): ?>
                                <tr>
                                    <td>
                                        <img src="<?= htmlspecialchars($p['thumbnail']) ?>" class="rounded border" style="width: 45px; height: 45px; object-fit: cover;">
                                    </td>
                                    <td>
                                        <div class="fw-bold"><?= htmlspecialchars($p['name']) ?></div>
                                        <small class="text-muted">SKU: <?= htmlspecialchars($p['sku']) ?></small>
                                    </td>
                                    <td><?= htmlspecialchars($p['category_name']) ?></td>
                                    <td><?= htmlspecialchars($p['brand_name'] ?? 'SPORT') ?></td>
                                    <td>
                                        <div class="fw-bold text-danger"><?= formatPrice($p['sale_price'] ?? $p['price']) ?></div>
                                        <?php if (!empty($p['sale_price'])): ?>
                                            <small class="text-muted text-decoration-line-through"><?= formatPrice($p['price']) ?></small>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <span class="badge <?= $p['stock_quantity'] <= 10 ? 'bg-danger' : 'bg-success' ?>">
                                            <?= $p['stock_quantity'] ?>
                                        </span>
                                    </td>
                                    <td><?= $p['sales_count'] ?></td>
                                    <td>
                                        <a href="<?= ADMIN_URL ?>/products.php?edit=<?= $p['id'] ?>" class="btn btn-sm btn-outline-primary py-0 px-2 me-1">Sửa</a>
                                        <a href="<?= ADMIN_URL ?>/products.php?action=delete&id=<?= $p['id'] ?>" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="return confirm('Bạn có chắc muốn xóa sản phẩm này?');">Xóa</a>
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
