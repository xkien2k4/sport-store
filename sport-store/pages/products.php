<?php
$pageTitle = 'Danh Sách Sản Phẩm Thể Thao – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';

$conn = getDBConnection();

// Các tham số lọc & phân trang
$categoryId = isset($_GET['category']) ? (int)$_GET['category'] : null;
$brandId = isset($_GET['brand']) ? (int)$_GET['brand'] : null;
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$sort = $_GET['sort'] ?? 'newest';
$minPrice = isset($_GET['min_price']) && is_numeric($_GET['min_price']) ? (float)$_GET['min_price'] : null;
$maxPrice = isset($_GET['max_price']) && is_numeric($_GET['max_price']) ? (float)$_GET['max_price'] : null;
$pageNumber = max(1, (int)($_GET['p'] ?? 1));
$limit = 12;
$offset = ($pageNumber - 1) * $limit;

// Xây dựng câu truy vấn SQL có Prepared Statements
$where = ["p.status = 'active'"];
$params = [];

if ($categoryId) {
    $where[] = "p.category_id = ?";
    $params[] = $categoryId;
}
if ($brandId) {
    $where[] = "p.brand_id = ?";
    $params[] = $brandId;
}
if (!empty($search)) {
    $where[] = "(p.name LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ?)";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
}
if ($minPrice !== null) {
    $where[] = "COALESCE(p.sale_price, p.price) >= ?";
    $params[] = $minPrice;
}
if ($maxPrice !== null) {
    $where[] = "COALESCE(p.sale_price, p.price) <= ?";
    $params[] = $maxPrice;
}

$whereClause = implode(" AND ", $where);

// Xử lý sắp xếp
$orderBy = "p.id DESC";
if ($sort === 'price_asc') {
    $orderBy = "COALESCE(p.sale_price, p.price) ASC";
} elseif ($sort === 'price_desc') {
    $orderBy = "COALESCE(p.sale_price, p.price) DESC";
} elseif ($sort === 'best_seller') {
    $orderBy = "p.sales_count DESC";
}

// Đếm tổng số sản phẩm để phân trang
$countSql = "SELECT COUNT(*) FROM products p WHERE {$whereClause}";
$countStmt = $conn->prepare($countSql);
$countStmt->execute($params);
$totalProducts = $countStmt->fetchColumn();
$totalPages = ceil($totalProducts / $limit);

// Lấy danh sách sản phẩm trang hiện tại
$sql = "
    SELECT p.*, b.name as brand_name, c.name as category_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE {$whereClause} 
    ORDER BY {$orderBy} 
    LIMIT {$limit} OFFSET {$offset}
";
$stmt = $conn->prepare($sql);
$stmt->execute($params);
$products = $stmt->fetchAll();

// Lấy danh mục và thương hiệu cho bộ lọc bên trái
$allCategories = $conn->query("SELECT id, name FROM categories WHERE status = 1 ORDER BY display_order ASC")->fetchAll();
$allBrands = $conn->query("SELECT id, name FROM brands WHERE status = 1 ORDER BY name ASC")->fetchAll();
?>

<div class="container my-4">
    <!-- Breadcrumb -->
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="<?= SITE_URL ?>" class="text-decoration-none text-muted">Trang chủ</a></li>
            <li class="breadcrumb-item active" aria-current="page">Sản phẩm thể thao</li>
        </ol>
    </nav>

    <div class="row g-4">
        <!-- BỘ LỌC TÌM KIẾM BÊN TRÁI -->
        <div class="col-lg-3">
            <div class="card p-3 shadow-sm border-0 sticky-top" style="top: 80px;">
                <div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                    <h5 class="fw-bold mb-0"><i class="bi bi-funnel-fill text-danger me-2"></i>Bộ Lọc</h5>
                    <a href="<?= SITE_URL ?>/index.php?page=products" class="small text-danger text-decoration-none">Đặt lại</a>
                </div>

                <form action="<?= SITE_URL ?>/index.php" method="GET">
                    <input type="hidden" name="page" value="products">
                    <?php if (!empty($search)): ?>
                        <input type="hidden" name="search" value="<?= htmlspecialchars($search) ?>">
                    <?php endif; ?>

                    <!-- Lọc danh mục -->
                    <div class="mb-4">
                        <label class="form-label fw-bold small text-uppercase">Danh Mục</label>
                        <div class="d-flex flex-column gap-1">
                            <a href="<?= SITE_URL ?>/index.php?page=products" 
                               class="text-decoration-none small py-1 px-2 rounded <?= empty($categoryId) ? 'bg-danger text-white fw-bold' : 'text-dark' ?>">
                               Tất cả danh mục
                            </a>
                            <?php foreach ($allCategories as $c): ?>
                                <a href="<?= SITE_URL ?>/index.php?page=products&category=<?= $c['id'] ?><?= $brandId ? '&brand='.$brandId : '' ?>" 
                                   class="text-decoration-none small py-1 px-2 rounded <?= $categoryId === (int)$c['id'] ? 'bg-danger text-white fw-bold' : 'text-dark hover-bg-light' ?>">
                                   <?= htmlspecialchars($c['name']) ?>
                                </a>
                            <?php endforeach; ?>
                        </div>
                    </div>

                    <!-- Lọc thương hiệu -->
                    <div class="mb-4">
                        <label class="form-label fw-bold small text-uppercase">Thương Hiệu</label>
                        <select name="brand" class="form-select form-select-sm" onchange="this.form.submit()">
                            <option value="">-- Tất cả thương hiệu --</option>
                            <?php foreach ($allBrands as $b): ?>
                                <option value="<?= $b['id'] ?>" <?= $brandId === (int)$b['id'] ? 'selected' : '' ?>>
                                    <?= htmlspecialchars($b['name']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <!-- Lọc khoảng giá -->
                    <div class="mb-4">
                        <label class="form-label fw-bold small text-uppercase">Khoảng Giá (VNĐ)</label>
                        <div class="row g-2">
                            <div class="col-6">
                                <input type="number" name="min_price" class="form-control form-control-sm" placeholder="Từ" value="<?= $minPrice ?? '' ?>">
                            </div>
                            <div class="col-6">
                                <input type="number" name="max_price" class="form-control form-control-sm" placeholder="Đến" value="<?= $maxPrice ?? '' ?>">
                            </div>
                        </div>
                    </div>

                    <button type="submit" class="btn btn-danger btn-sm w-100 fw-bold">
                        <i class="bi bi-filter"></i> ÁP DỤNG LỌC
                    </button>
                </form>
            </div>
        </div>

        <!-- DANH SÁCH SẢN PHẨM BÊN PHẢI -->
        <div class="col-lg-9">
            <!-- Header công cụ sắp xếp -->
            <div class="bg-white p-3 rounded shadow-sm border mb-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
                <div>
                    <h5 class="fw-bold mb-0">
                        <?php if (!empty($search)): ?>
                            Kết quả tìm kiếm cho: "<?= htmlspecialchars($search) ?>"
                        <?php else: ?>
                            Tất Cả Sản Phẩm Thể Thao
                        <?php endif; ?>
                    </h5>
                    <small class="text-muted">Tìm thấy <?= $totalProducts ?> sản phẩm phù hợp</small>
                </div>

                <!-- Dropdown sắp xếp -->
                <div class="d-flex align-items-center gap-2">
                    <span class="small text-muted text-nowrap">Sắp xếp:</span>
                    <select class="form-select form-select-sm" style="width: auto;" onchange="location = this.value;">
                        <?php
                        $currentUrl = SITE_URL . "/index.php?page=products" . 
                                      ($categoryId ? "&category={$categoryId}" : "") . 
                                      ($brandId ? "&brand={$brandId}" : "") . 
                                      (!empty($search) ? "&search=" . urlencode($search) : "");
                        ?>
                        <option value="<?= $currentUrl ?>&sort=newest" <?= $sort === 'newest' ? 'selected' : '' ?>>Mới nhất</option>
                        <option value="<?= $currentUrl ?>&sort=price_asc" <?= $sort === 'price_asc' ? 'selected' : '' ?>>Giá tăng dần</option>
                        <option value="<?= $currentUrl ?>&sort=price_desc" <?= $sort === 'price_desc' ? 'selected' : '' ?>>Giá giảm dần</option>
                        <option value="<?= $currentUrl ?>&sort=best_seller" <?= $sort === 'best_seller' ? 'selected' : '' ?>>Bán chạy nhất</option>
                    </select>
                </div>
            </div>

            <!-- Grid sản phẩm -->
            <?php if (empty($products)): ?>
                <div class="text-center py-5 bg-white rounded border shadow-sm">
                    <i class="bi bi-inbox text-muted display-4"></i>
                    <h5 class="mt-3">Không tìm thấy sản phẩm nào!</h5>
                    <p class="text-muted small">Hãy thử tìm với từ khóa khác hoặc bỏ các bộ lọc giá / danh mục.</p>
                    <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-danger btn-sm">Xem tất cả sản phẩm</a>
                </div>
            <?php else: ?>
                <div class="row g-3">
                    <?php foreach ($products as $item): ?>
                        <div class="col-6 col-md-4">
                            <div class="card h-100 product-card bg-white">
                                <div class="product-thumb-container">
                                    <?php if (!empty($item['sale_price']) && $item['sale_price'] < $item['price']): ?>
                                        <?php $percent = round((($item['price'] - $item['sale_price']) / $item['price']) * 100); ?>
                                        <span class="badge-sale">-<?= $percent ?>%</span>
                                    <?php endif; ?>
                                    <button type="button" class="btn-wishlist" onclick="toggleWishlist(<?= $item['id'] ?>, this)">
                                        <i class="bi bi-heart"></i>
                                    </button>
                                    <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>">
                                        <img src="<?= htmlspecialchars($item['thumbnail']) ?>" alt="<?= htmlspecialchars($item['name']) ?>">
                                    </a>
                                </div>
                                <div class="card-body p-3 d-flex flex-column">
                                    <div class="small text-danger fw-bold text-uppercase"><?= htmlspecialchars($item['brand_name'] ?? 'SPORT') ?></div>
                                    <h6 class="card-title fw-semibold text-truncate-2 mb-2" style="font-size: 0.95rem; min-height: 2.7rem;">
                                        <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>" class="text-dark text-decoration-none">
                                            <?= htmlspecialchars($item['name']) ?>
                                        </a>
                                    </h6>
                                    <div class="mt-auto">
                                        <div class="d-flex align-items-baseline gap-2 mb-2">
                                            <span class="text-danger fw-bold fs-5">
                                                <?= formatPrice($item['sale_price'] ?? $item['price']) ?>
                                            </span>
                                            <?php if (!empty($item['sale_price']) && $item['sale_price'] < $item['price']): ?>
                                                <span class="text-muted text-decoration-line-through small">
                                                    <?= formatPrice($item['price']) ?>
                                                </span>
                                            <?php endif; ?>
                                        </div>
                                        <div class="d-flex justify-content-between align-items-center">
                                            <small class="text-muted"><i class="bi bi-bag-check me-1"></i>Đã bán: <?= $item['sales_count'] ?></small>
                                            <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>" class="btn btn-outline-danger btn-sm">
                                                Chi tiết
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>

                <!-- Phân trang -->
                <?php if ($totalPages > 1): ?>
                    <nav class="mt-4">
                        <ul class="pagination justify-content-center">
                            <?php for ($i = 1; $i <= $totalPages; $i++): ?>
                                <li class="page-item <?= $i === $pageNumber ? 'active' : '' ?>">
                                    <a class="page-link <?= $i === $pageNumber ? 'bg-danger border-danger' : 'text-danger' ?>" 
                                       href="<?= $currentUrl ?>&sort=<?= $sort ?>&p=<?= $i ?>">
                                        <?= $i ?>
                                    </a>
                                </li>
                            <?php endfor; ?>
                        </ul>
                    </nav>
                <?php endif; ?>
            <?php endif; ?>
        </div>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
