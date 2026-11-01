<?php
requireLogin();
$conn = getDBConnection();
$userId = $_SESSION['user_id'];

// Xóa sản phẩm khỏi wishlist
if (isset($_GET['remove'])) {
    $removeId = (int)$_GET['remove'];
    $del = $conn->prepare("DELETE FROM wishlists WHERE user_id = ? AND product_id = ?");
    $del->execute([$userId, $removeId]);
    setFlash('info', 'Đã xóa sản phẩm khỏi danh sách yêu thích.');
    redirect(SITE_URL . '/index.php?page=wishlist');
}

// Lấy danh sách sản phẩm yêu thích
$stmt = $conn->prepare("
    SELECT p.*, b.name as brand_name 
    FROM wishlists w 
    JOIN products p ON w.product_id = p.id 
    LEFT JOIN brands b ON p.brand_id = b.id 
    WHERE w.user_id = ? 
    ORDER BY w.id DESC
");
$stmt->execute([$userId]);
$wishlistItems = $stmt->fetchAll();

$pageTitle = 'Sản Phẩm Yêu Thích – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-4">
    <h3 class="fw-bold mb-4 text-uppercase"><i class="bi bi-heart-fill text-danger me-2"></i>Sản Phẩm Yêu Thích Của Bạn</h3>

    <?php if (empty($wishlistItems)): ?>
        <div class="card p-5 text-center bg-white border-0 shadow-sm">
            <div class="display-3 text-muted mb-3"><i class="bi bi-heartbreak"></i></div>
            <h5 class="fw-bold">Chưa có sản phẩm yêu thích nào</h5>
            <p class="text-muted">Nhấn vào biểu tượng trái tim trên các sản phẩm bạn quan tâm để lưu lại tại đây.</p>
            <div>
                <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-danger">Khám phá sản phẩm</a>
            </div>
        </div>
    <?php else: ?>
        <div class="row g-3">
            <?php foreach ($wishlistItems as $item): ?>
                <div class="col-6 col-md-4 col-lg-3">
                    <div class="card h-100 product-card bg-white">
                        <div class="product-thumb-container">
                            <a href="<?= SITE_URL ?>/index.php?page=wishlist&remove=<?= $item['id'] ?>" class="btn-wishlist text-danger" title="Xóa khỏi yêu thích">
                                <i class="bi bi-x-lg"></i>
                            </a>
                            <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>">
                                <img src="<?= htmlspecialchars($item['thumbnail']) ?>" alt="<?= htmlspecialchars($item['name']) ?>">
                            </a>
                        </div>
                        <div class="card-body p-3 d-flex flex-column">
                            <div class="small text-danger fw-bold text-uppercase"><?= htmlspecialchars($item['brand_name'] ?? 'SPORT') ?></div>
                            <h6 class="card-title fw-bold text-truncate mb-2">
                                <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>" class="text-dark text-decoration-none">
                                    <?= htmlspecialchars($item['name']) ?>
                                </a>
                            </h6>
                            <div class="text-danger fw-bold mt-auto mb-2"><?= formatPrice($item['sale_price'] ?? $item['price']) ?></div>
                            <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['id'] ?>" class="btn btn-danger btn-sm w-100">
                                Mua ngay
                            </a>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
