<?php
$pageTitle = 'SPORT STORE – Cửa Hàng Thể Thao Trực Tuyến Hàng Đầu';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';

$conn = getDBConnection();

// Lấy banner trang chủ
$bannersStmt = $conn->query("SELECT * FROM banners WHERE status = 1 AND position = 'home_slider' ORDER BY display_order ASC");
$banners = $bannersStmt->fetchAll();

// Lấy danh mục nổi bật kèm số lượng sản phẩm
$catsStmt = $conn->query("
    SELECT c.id, c.name, c.slug, COUNT(p.id) as product_count 
    FROM categories c 
    LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
    WHERE c.status = 1 
    GROUP BY c.id 
    ORDER BY c.display_order ASC 
    LIMIT 6
");
$categories = $catsStmt->fetchAll();

// Sản phẩm nổi bật
$featuredStmt = $conn->query("
    SELECT p.*, b.name as brand_name, c.name as category_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE p.status = 'active' AND p.is_featured = 1 
    ORDER BY p.id DESC 
    LIMIT 8
");
$featuredProducts = $featuredStmt->fetchAll();

// Sản phẩm mới nhất
$newStmt = $conn->query("
    SELECT p.*, b.name as brand_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    WHERE p.status = 'active' AND p.is_new = 1 
    ORDER BY p.id DESC 
    LIMIT 8
");
$newProducts = $newStmt->fetchAll();

// Sản phẩm bán chạy nhất
$bestStmt = $conn->query("
    SELECT p.*, b.name as brand_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    WHERE p.status = 'active' 
    ORDER BY p.sales_count DESC 
    LIMIT 4
");
$bestProducts = $bestStmt->fetchAll();

// Lấy thương hiệu
$brands = $conn->query("SELECT * FROM brands WHERE status = 1 LIMIT 6")->fetchAll();
?>

<!-- 1. HERO BANNER SLIDER -->
<div class="container mt-2">
    <div id="homeBannerCarousel" class="carousel slide banner-carousel shadow rounded overflow-hidden" data-bs-ride="carousel">
        <div class="carousel-inner">
            <?php foreach ($banners as $idx => $ban): ?>
                <div class="carousel-item <?= $idx === 0 ? 'active' : '' ?>">
                    <img src="<?= htmlspecialchars($ban['image_url']) ?>" class="d-block w-100" alt="<?= htmlspecialchars($ban['title']) ?>">
                    <div class="carousel-caption text-start d-flex align-items-center h-100 ps-4 ps-md-5">
                        <div class="banner-caption-box rounded-3 text-white">
                            <span class="badge bg-danger mb-2 px-3 py-2 text-uppercase">Bộ Sưu Tập Mùa Giải Mới 2026</span>
                            <h1 class="display-6 fw-extrabold text-uppercase text-white mb-2"><?= htmlspecialchars($ban['title']) ?></h1>
                            <p class="lead mb-4 text-light"><?= htmlspecialchars($ban['subtitle']) ?></p>
                            <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-danger btn-lg px-4 fw-bold">
                                MUA SẮM NGAY <i class="bi bi-arrow-right ms-2"></i>
                            </a>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#homeBannerCarousel" data-bs-slide="prev">
            <span class="carousel-control-prev-icon"></span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#homeBannerCarousel" data-bs-slide="next">
            <span class="carousel-control-next-icon"></span>
        </button>
    </div>
</div>

<!-- 2. CAM KẾT VÀNG DỊCH VỤ -->
<div class="container my-4">
    <div class="row g-3">
        <div class="col-6 col-md-3">
            <div class="p-3 bg-white border rounded shadow-sm d-flex align-items-center gap-3">
                <i class="bi bi-truck text-danger fs-1"></i>
                <div>
                    <h6 class="mb-0 fw-bold">Giao Hàng Toàn Quốc</h6>
                    <small class="text-muted">Nhận hàng thanh toán COD</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-md-3">
            <div class="p-3 bg-white border rounded shadow-sm d-flex align-items-center gap-3">
                <i class="bi bi-shield-check text-danger fs-1"></i>
                <div>
                    <h6 class="mb-0 fw-bold">100% Chính Hãng</h6>
                    <small class="text-muted">Đảm bảo nguồn gốc xuất xứ</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-md-3">
            <div class="p-3 bg-white border rounded shadow-sm d-flex align-items-center gap-3">
                <i class="bi bi-arrow-repeat text-danger fs-1"></i>
                <div>
                    <h6 class="mb-0 fw-bold">Đổi Trả 15 Ngày</h6>
                    <small class="text-muted">Lỗi 1 đổi 1 nhanh chóng</small>
                </div>
            </div>
        </div>
        <div class="col-6 col-md-3">
            <div class="p-3 bg-white border rounded shadow-sm d-flex align-items-center gap-3">
                <i class="bi bi-headset text-danger fs-1"></i>
                <div>
                    <h6 class="mb-0 fw-bold">Hỗ Trợ 24/7</h6>
                    <small class="text-muted">Hotline tư vấn tận tâm</small>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- 3. DANH MỤC NỔI BẬT -->
<div class="container my-5">
    <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
        <h4 class="fw-bold mb-0 text-uppercase"><i class="bi bi-grid-fill text-danger me-2"></i>Danh Mục Thể Thao</h4>
        <a href="<?= SITE_URL ?>/index.php?page=products" class="text-danger fw-semibold text-decoration-none">
            Xem tất cả <i class="bi bi-arrow-right"></i>
        </a>
    </div>
    <div class="row g-3">
        <?php foreach ($categories as $cat): ?>
            <div class="col-6 col-md-4 col-lg-2">
                <a href="<?= SITE_URL ?>/index.php?page=products&category=<?= $cat['id'] ?>" class="text-decoration-none text-dark">
                    <div class="card h-100 text-center p-3 border hover-shadow transition">
                        <div class="mb-2 text-danger fs-1"><i class="bi bi-trophy"></i></div>
                        <h6 class="fw-bold mb-1"><?= htmlspecialchars($cat['name']) ?></h6>
                        <small class="text-muted"><?= $cat['product_count'] ?> sản phẩm</small>
                    </div>
                </a>
            </div>
        <?php endforeach; ?>
    </div>
</div>

<!-- 4. SẢN PHẨM NỔI BẬT -->
<div class="container my-5">
    <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
        <div>
            <h4 class="fw-bold mb-0 text-uppercase"><i class="bi bi-fire text-danger me-2"></i>Sản Phẩm Nổi Bật</h4>
            <small class="text-muted">Các sản phẩm được nhiều vận động viên tin dùng nhất</small>
        </div>
        <a href="<?= SITE_URL ?>/index.php?page=products" class="text-danger fw-semibold text-decoration-none">
            Xem thêm <i class="bi bi-arrow-right"></i>
        </a>
    </div>
    <div class="row g-3">
        <?php foreach ($featuredProducts as $item): ?>
            <div class="col-6 col-md-4 col-lg-3">
                <div class="card h-100 product-card">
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
                        <div class="small text-danger text-uppercase fw-semibold mb-1"><?= htmlspecialchars($item['brand_name'] ?? 'SPORT') ?></div>
                        <h6 class="card-title fw-bold text-truncate-2 mb-2" style="font-size: 0.95rem; min-height: 2.8rem;">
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
                                    Xem chi tiết
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</div>

<!-- 5. BÁN CHẠY NHẤT -->
<div class="container my-5 bg-white p-4 rounded shadow-sm border">
    <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
        <h4 class="fw-bold mb-0 text-uppercase"><i class="bi bi-trophy-fill text-warning me-2"></i>Sản Phẩm Bán Chạy Nhất</h4>
        <a href="<?= SITE_URL ?>/index.php?page=products&sort=best_seller" class="text-danger fw-semibold text-decoration-none">Xem toàn bộ</a>
    </div>
    <div class="row g-3">
        <?php foreach ($bestProducts as $item): ?>
            <div class="col-6 col-md-3">
                <div class="card h-100 product-card">
                    <div class="product-thumb-container">
                        <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>">
                            <img src="<?= htmlspecialchars($item['thumbnail']) ?>" alt="<?= htmlspecialchars($item['name']) ?>">
                        </a>
                    </div>
                    <div class="card-body p-3">
                        <div class="small text-danger fw-bold"><?= htmlspecialchars($item['brand_name'] ?? 'SPORT') ?></div>
                        <h6 class="card-title fw-bold text-truncate mb-2">
                            <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>" class="text-dark text-decoration-none">
                                <?= htmlspecialchars($item['name']) ?>
                            </a>
                        </h6>
                        <div class="text-danger fw-bold"><?= formatPrice($item['sale_price'] ?? $item['price']) ?></div>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</div>

<!-- 6. THƯƠNG HIỆU THỂ THAO ĐỒNG HÀNH -->
<div class="container my-5 text-center">
    <h5 class="fw-bold text-uppercase text-muted mb-4">Các Thương Hiệu Thể Thao Đồng Hành</h5>
    <div class="row g-3 justify-content-center">
        <?php foreach ($brands as $b): ?>
            <div class="col-4 col-md-2">
                <div class="p-3 border rounded bg-white fw-bold fs-5 text-dark">
                    <?= htmlspecialchars($b['name']) ?>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
