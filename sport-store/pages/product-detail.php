<?php
$conn = getDBConnection();
$productId = (int)($_GET['id'] ?? 0);

// Tăng lượt xem
$conn->prepare("UPDATE products SET views_count = views_count + 1 WHERE id = ?")->execute([$productId]);

// Lấy chi tiết sản phẩm
$stmt = $conn->prepare("
    SELECT p.*, b.name as brand_name, c.name as category_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE p.id = ? AND p.status = 'active'
");
$stmt->execute([$productId]);
$product = $stmt->fetch();

if (!$product) {
    setFlash('danger', 'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.');
    redirect(SITE_URL . '/index.php?page=products');
}

$pageTitle = $product['name'] . ' – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';

// Lấy danh sách biến thể size/color
$varStmt = $conn->prepare("SELECT * FROM product_variants WHERE product_id = ?");
$varStmt->execute([$productId]);
$variants = $varStmt->fetchAll();

// Lấy ảnh phụ
$imgStmt = $conn->prepare("SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order ASC");
$imgStmt->execute([$productId]);
$extraImages = $imgStmt->fetchAll();

// Lấy danh sách đánh giá
$revStmt = $conn->prepare("
    SELECT r.*, u.fullname, u.avatar 
    FROM reviews r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.product_id = ? AND r.status = 'approved' 
    ORDER BY r.id DESC
");
$revStmt->execute([$productId]);
$reviews = $revStmt->fetchAll();
$avgRating = 5;
if (!empty($reviews)) {
    $sum = array_sum(array_column($reviews, 'rating'));
    $avgRating = round($sum / count($reviews), 1);
}

// Xử lý gửi đánh giá mới
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_review') {
    if (!isLoggedIn()) {
        setFlash('warning', 'Vui lòng đăng nhập để gửi đánh giá sản phẩm.');
        redirect(SITE_URL . '/index.php?page=login');
    }
    $rating = max(1, min(5, (int)($_POST['rating'] ?? 5)));
    $comment = sanitize($_POST['comment'] ?? '');
    if (!empty($comment)) {
        $insRev = $conn->prepare("INSERT INTO reviews (product_id, user_id, rating, comment, status) VALUES (?, ?, ?, ?, 'approved')");
        $insRev->execute([$productId, $_SESSION['user_id'], $rating, $comment]);
        setFlash('success', 'Cảm ơn bạn! Đánh giá sản phẩm đã được gửi thành công.');
        redirect(SITE_URL . '/index.php?page=product-detail&id=' . $productId);
    }
}
?>

<div class="container my-4">
    <!-- Breadcrumb -->
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="<?= SITE_URL ?>" class="text-decoration-none text-muted">Trang chủ</a></li>
            <li class="breadcrumb-item"><a href="<?= SITE_URL ?>/index.php?page=products&category=<?= $product['category_id'] ?>" class="text-decoration-none text-muted"><?= htmlspecialchars($product['category_name']) ?></a></li>
            <li class="breadcrumb-item active text-truncate" style="max-width: 400px;"><?= htmlspecialchars($product['name']) ?></li>
        </ol>
    </nav>

    <!-- Chi tiết sản phẩm -->
    <div class="card border-0 shadow-sm p-4 bg-white mb-4">
        <div class="row g-4">
            <!-- Hình ảnh -->
            <div class="col-lg-5 text-center">
                <div class="border rounded p-2 mb-2 bg-light">
                    <img id="mainProductImage" src="<?= htmlspecialchars($product['thumbnail']) ?>" 
                         alt="<?= htmlspecialchars($product['name']) ?>" class="img-fluid rounded" style="max-height: 420px; object-fit: contain;">
                </div>
                <!-- Thumbnail phụ -->
                <div class="d-flex gap-2 justify-content-center">
                    <img src="<?= htmlspecialchars($product['thumbnail']) ?>" class="border rounded p-1" style="width: 60px; height: 60px; object-fit: cover; cursor: pointer;" onclick="document.getElementById('mainProductImage').src = this.src">
                    <?php foreach ($extraImages as $img): ?>
                        <img src="<?= htmlspecialchars($img['image_url']) ?>" class="border rounded p-1" style="width: 60px; height: 60px; object-fit: cover; cursor: pointer;" onclick="document.getElementById('mainProductImage').src = this.src">
                    <?php endforeach; ?>
                </div>
            </div>

            <!-- Thông tin và Đặt hàng -->
            <div class="col-lg-7">
                <div class="badge bg-danger mb-2 text-uppercase"><?= htmlspecialchars($product['brand_name'] ?? 'SPORT') ?></div>
                <h3 class="fw-bold mb-2"><?= htmlspecialchars($product['name']) ?></h3>
                
                <div class="d-flex align-items-center gap-3 mb-3 small">
                    <div class="text-warning">
                        <?php for ($i = 1; $i <= 5; $i++): ?>
                            <i class="bi bi-star<?= $i <= round($avgRating) ? '-fill' : '' ?>"></i>
                        <?php endfor; ?>
                        <span class="text-dark fw-bold ms-1"><?= $avgRating ?>/5</span>
                        <span class="text-muted">(<?= count($reviews) ?> đánh giá)</span>
                    </div>
                    <span class="text-muted">|</span>
                    <span class="text-muted">Mã SKU: <strong><?= htmlspecialchars($product['sku']) ?></strong></span>
                    <span class="text-muted">|</span>
                    <span class="text-muted">Đã bán: <strong><?= $product['sales_count'] ?></strong></span>
                </div>

                <!-- Giá -->
                <div class="p-3 bg-light rounded mb-3 d-flex align-items-baseline gap-3">
                    <span class="text-danger fw-bold display-6">
                        <?= formatPrice($product['sale_price'] ?? $product['price']) ?>
                    </span>
                    <?php if (!empty($product['sale_price']) && $product['sale_price'] < $product['price']): ?>
                        <span class="text-muted text-decoration-line-through fs-5">
                            <?= formatPrice($product['price']) ?>
                        </span>
                        <?php $discountPercent = round((($product['price'] - $product['sale_price']) / $product['price']) * 100); ?>
                        <span class="badge bg-danger">Tiết kiệm <?= $discountPercent ?>%</span>
                    <?php endif; ?>
                </div>

                <p class="text-secondary mb-4"><?= nl2br(htmlspecialchars($product['short_description'] ?? '')) ?></p>

                <!-- Form thêm vào giỏ hàng -->
                <form action="<?= SITE_URL ?>/index.php?page=cart" method="POST">
                    <input type="hidden" name="action" value="add">
                    <input type="hidden" name="product_id" value="<?= $product['id'] ?>">
                    
                    <!-- Chọn Kích cỡ / Biến thể nếu có -->
                    <?php if (!empty($variants)): ?>
                        <div class="mb-3">
                            <label class="form-label fw-bold small text-uppercase">Chọn Kích Cỡ / Phiên Bản:</label>
                            <input type="hidden" name="variant_id" id="selected_variant_id" value="<?= $variants[0]['id'] ?>">
                            <div class="d-flex flex-wrap gap-2">
                                <?php foreach ($variants as $idx => $v): ?>
                                    <button type="button" class="variant-btn <?= $idx === 0 ? 'active' : '' ?>" 
                                            onclick="selectVariant(<?= $v['id'] ?>, '<?= $v['size'] ?>', '<?= $v['color'] ?>', <?= $v['stock'] ?>, this)">
                                        <?= htmlspecialchars($v['size']) ?> - <?= htmlspecialchars($v['color']) ?>
                                    </button>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php endif; ?>

                    <!-- Số lượng & Tồn kho -->
                    <div class="mb-4">
                        <label class="form-label fw-bold small text-uppercase">Số Lượng:</label>
                        <div class="d-flex align-items-center gap-3">
                            <div class="input-group" style="width: 130px;">
                                <button class="btn btn-outline-secondary" type="button" id="btn_qty_minus">-</button>
                                <input type="number" id="product_qty" name="quantity" class="form-control text-center" value="1" min="1" max="<?= $product['stock_quantity'] ?>">
                                <button class="btn btn-outline-secondary" type="button" id="btn_qty_plus">+</button>
                            </div>
                            <span class="small text-muted">
                                Còn lại: <strong id="stock-display" class="text-success"><?= $product['stock_quantity'] ?></strong> sản phẩm
                            </span>
                        </div>
                    </div>

                    <div class="d-flex gap-3">
                        <button type="submit" class="btn btn-danger btn-lg px-4 fw-bold flex-grow-1">
                            <i class="bi bi-cart-plus me-2"></i> THÊM VÀO GIỎ HÀNG
                        </button>
                        <button type="button" class="btn btn-outline-danger btn-lg" onclick="toggleWishlist(<?= $product['id'] ?>, this)">
                            <i class="bi bi-heart"></i>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Mô tả chi tiết & Đánh giá -->
    <div class="card border-0 shadow-sm p-4 bg-white">
        <ul class="nav nav-tabs mb-4" id="detailTab" role="tablist">
            <li class="nav-item">
                <button class="nav-link active fw-bold text-dark" id="desc-tab" data-bs-toggle="tab" data-bs-target="#desc">MÔ TẢ CHI TIẾT</button>
            </li>
            <li class="nav-item">
                <button class="nav-link fw-bold text-dark" id="review-tab" data-bs-toggle="tab" data-bs-target="#review">ĐÁNH GIÁ (<?= count($reviews) ?>)</button>
            </li>
        </ul>
        <div class="tab-content" id="detailTabContent">
            <!-- Tab Mô tả -->
            <div class="tab-pane fade show active" id="desc">
                <div class="lead fs-6" style="line-height: 1.8;">
                    <?= nl2br(htmlspecialchars($product['description'] ?? $product['short_description'])) ?>
                </div>
            </div>

            <!-- Tab Đánh giá -->
            <div class="tab-pane fade" id="review">
                <!-- Form đánh giá nếu đã đăng nhập -->
                <div class="card bg-light p-3 border mb-4">
                    <h6 class="fw-bold mb-3">Viết đánh giá của bạn</h6>
                    <?php if (isLoggedIn()): ?>
                        <form action="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $product['id'] ?>" method="POST">
                            <input type="hidden" name="action" value="add_review">
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Số sao đánh giá:</label>
                                <select name="rating" class="form-select form-select-sm" style="width: 150px;">
                                    <option value="5">⭐⭐⭐⭐⭐ 5 sao</option>
                                    <option value="4">⭐⭐⭐⭐ 4 sao</option>
                                    <option value="3">⭐⭐⭐ 3 sao</option>
                                    <option value="2">⭐⭐ 2 sao</option>
                                    <option value="1">⭐ 1 sao</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label small fw-bold">Nhận xét chi tiết:</label>
                                <textarea name="comment" class="form-control" rows="3" placeholder="Chia sẻ cảm nhận về chất vải, độ êm, form dáng..." required></textarea>
                            </div>
                            <button type="submit" class="btn btn-danger btn-sm px-3 fw-bold">Gửi đánh giá</button>
                        </form>
                    <?php else: ?>
                        <p class="small text-muted mb-0">
                            Vui lòng <a href="<?= SITE_URL ?>/index.php?page=login" class="text-danger fw-bold">Đăng nhập</a> để đánh giá sản phẩm này.
                        </p>
                    <?php endif; ?>
                </div>

                <!-- Danh sách đánh giá -->
                <?php if (empty($reviews)): ?>
                    <p class="text-muted">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên trải nghiệm!</p>
                <?php else: ?>
                    <div class="d-flex flex-column gap-3">
                        <?php foreach ($reviews as $r): ?>
                            <div class="border-bottom pb-3">
                                <div class="d-flex justify-content-between">
                                    <strong class="text-dark"><i class="bi bi-person-check-fill text-success me-1"></i><?= htmlspecialchars($r['fullname']) ?></strong>
                                    <small class="text-muted"><?= date('d/m/Y H:i', strtotime($r['created_at'])) ?></small>
                                </div>
                                <div class="text-warning small my-1">
                                    <?php for ($i = 1; $i <= 5; $i++): ?>
                                        <i class="bi bi-star<?= $i <= $r['rating'] ? '-fill' : '' ?>"></i>
                                    <?php endfor; ?>
                                </div>
                                <p class="mb-0 text-secondary"><?= nl2br(htmlspecialchars($r['comment'])) ?></p>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</div>

<script>
function selectVariant(id, size, color, stock, btn) {
    document.querySelectorAll('.variant-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('selected_variant_id').value = id;
    document.getElementById('stock-display').innerText = stock;
    document.getElementById('product_qty').setAttribute('max', stock);
}
</script>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
