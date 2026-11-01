<?php
$conn = getDBConnection();
// Lấy danh sách danh mục hiển thị trên menu
$menuCategoriesStmt = $conn->query("SELECT id, name, slug FROM categories WHERE status = 1 ORDER BY display_order ASC");
$menuCategories = $menuCategoriesStmt->fetchAll();
$cartCount = getCartCount();
$user = getCurrentUser();
?>
<!-- Topbar Thông tin & Khuyến mãi -->
<div class="bg-dark text-white py-1 small border-bottom border-secondary">
    <div class="container d-flex justify-content-between align-items-center">
        <div>
            <span class="me-3"><i class="bi bi-telephone-fill text-danger me-1"></i> Hotline: <strong>1900 8899</strong></span>
            <span class="d-none d-md-inline"><i class="bi bi-geo-alt-fill text-danger me-1"></i> Hệ thống 15 cửa hàng toàn quốc</span>
        </div>
        <div>
            <span class="badge bg-danger text-white me-2">HOT</span>
            <span class="d-none d-sm-inline">Freeship đơn từ 500K | Mã <strong>FREESHIP</strong></span>
        </div>
    </div>
</div>

<!-- Header chính -->
<header class="bg-black text-white sticky-top shadow-sm py-2">
    <div class="container">
        <div class="row align-items-center gy-2">
            <!-- Logo -->
            <div class="col-6 col-md-3">
                <a href="<?= SITE_URL ?>" class="text-decoration-none text-white d-flex align-items-center">
                    <span class="sport-logo-text"><span class="text-danger">SPORT</span>STORE</span>
                </a>
            </div>

            <!-- Thanh tìm kiếm -->
            <div class="col-12 col-md-5 order-3 order-md-2">
                <form action="<?= SITE_URL ?>/index.php" method="GET" class="input-group">
                    <input type="hidden" name="page" value="products">
                    <input type="text" name="search" class="form-control border-danger bg-dark text-white" 
                           placeholder="Tìm áo bóng đá, giày Nike, đồ tập..." 
                           value="<?= htmlspecialchars($_GET['search'] ?? '') ?>">
                    <button class="btn btn-danger px-3" type="submit">
                        <i class="bi bi-search"></i>
                    </button>
                </form>
            </div>

            <!-- Icon hành động: Yêu thích, Tài khoản, Giỏ hàng -->
            <div class="col-6 col-md-4 order-2 order-md-3 text-end d-flex justify-content-end align-items-center gap-3">
                <!-- Yêu thích -->
                <a href="<?= SITE_URL ?>/index.php?page=wishlist" class="text-white position-relative text-decoration-none d-none d-sm-inline-block">
                    <i class="bi bi-heart fs-5"></i>
                </a>

                <!-- Tài khoản -->
                <?php if (isLoggedIn()): ?>
                    <div class="dropdown">
                        <button class="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-1" type="button" data-bs-toggle="dropdown">
                            <i class="bi bi-person-circle"></i>
                            <span class="d-none d-lg-inline"><?= htmlspecialchars($user['fullname']) ?></span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark shadow">
                            <?php if (isAdmin()): ?>
                                <li><a class="dropdown-item text-warning fw-bold" href="<?= ADMIN_URL ?>"><i class="bi bi-speedometer2 me-2"></i>Trang Quản Trị (Admin)</a></li>
                                <li><hr class="dropdown-divider"></li>
                            <?php endif; ?>
                            <li><a class="dropdown-item" href="<?= SITE_URL ?>/index.php?page=profile"><i class="bi bi-person me-2"></i>Hồ sơ cá nhân</a></li>
                            <li><a class="dropdown-item" href="<?= SITE_URL ?>/index.php?page=orders"><i class="bi bi-bag-check me-2"></i>Đơn hàng của tôi</a></li>
                            <li><a class="dropdown-item" href="<?= SITE_URL ?>/index.php?page=wishlist"><i class="bi bi-heart me-2"></i>Sản phẩm yêu thích</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item text-danger" href="<?= SITE_URL ?>/index.php?page=logout"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</a></li>
                        </ul>
                    </div>
                <?php else: ?>
                    <div class="d-flex gap-2">
                        <a href="<?= SITE_URL ?>/index.php?page=login" class="btn btn-outline-light btn-sm">Đăng nhập</a>
                        <a href="<?= SITE_URL ?>/index.php?page=register" class="btn btn-danger btn-sm d-none d-sm-inline-block">Đăng ký</a>
                    </div>
                <?php endif; ?>

                <!-- Giỏ hàng -->
                <a href="<?= SITE_URL ?>/index.php?page=cart" class="btn btn-danger position-relative btn-sm px-3 py-1">
                    <i class="bi bi-cart3 fs-6"></i>
                    <span class="d-none d-md-inline ms-1 fw-bold">Giỏ hàng</span>
                    <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark font-monospace" id="cart-counter">
                        <?= $cartCount ?>
                    </span>
                </a>
            </div>
        </div>
    </div>
</header>

<!-- Menu điều hướng chính -->
<nav class="navbar navbar-expand-lg navbar-dark bg-secondary-dark py-0 border-top border-dark">
    <div class="container">
        <button class="navbar-toggler py-2 my-1" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar">
            <span class="navbar-toggler-icon"></span> <span class="ms-1 small">DANH MỤC THỂ THAO</span>
        </button>
        <div class="collapse navbar-collapse" id="mainNavbar">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                <li class="nav-item">
                    <a class="nav-link fw-semibold px-3 py-2 <?= (!isset($_GET['page']) || $_GET['page'] === 'home') ? 'active text-danger' : '' ?>" href="<?= SITE_URL ?>">
                        <i class="bi bi-house-door me-1"></i> TRANG CHỦ
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link fw-semibold px-3 py-2 <?= (isset($_GET['page']) && $_GET['page'] === 'products' && empty($_GET['category'])) ? 'active text-danger' : '' ?>" href="<?= SITE_URL ?>/index.php?page=products">
                        TẤT CẢ SẢN PHẨM
                    </a>
                </li>
                <?php foreach ($menuCategories as $cat): ?>
                    <li class="nav-item">
                        <a class="nav-link px-3 py-2 <?= (isset($_GET['category']) && (int)$_GET['category'] === (int)$cat['id']) ? 'active text-danger fw-bold' : '' ?>" 
                           href="<?= SITE_URL ?>/index.php?page=products&category=<?= $cat['id'] ?>">
                            <?= htmlspecialchars($cat['name']) ?>
                        </a>
                    </li>
                <?php endforeach; ?>
                <li class="nav-item">
                    <a class="nav-link px-3 py-2 text-warning fw-semibold" href="<?= SITE_URL ?>/index.php?page=products&sale=1">
                        <i class="bi bi-lightning-charge-fill"></i> KHUYẾN MÃI HOT
                    </a>
                </li>
            </ul>
        </div>
    </div>
</nav>

<main class="flex-grow-1">
    <div class="container my-3">
        <?php displayFlash(); ?>
    </div>
