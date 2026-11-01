<?php
$conn = getDBConnection();

if (!isset($_SESSION['cart'])) {
    $_SESSION['cart'] = [];
}

// Xử lý các thao tác giỏ hàng
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    // Thêm vào giỏ
    if ($action === 'add') {
        $productId = (int)($_POST['product_id'] ?? 0);
        $variantId = (int)($_POST['variant_id'] ?? 0);
        $quantity = max(1, (int)($_POST['quantity'] ?? 1));

        $stmt = $conn->prepare("SELECT * FROM products WHERE id = ? AND status = 'active'");
        $stmt->execute([$productId]);
        $prod = $stmt->fetch();

        if ($prod) {
            $variantInfo = 'Mặc định';
            if ($variantId > 0) {
                $vStmt = $conn->prepare("SELECT size, color FROM product_variants WHERE id = ?");
                $vStmt->execute([$variantId]);
                $v = $vStmt->fetch();
                if ($v) {
                    $variantInfo = $v['size'] . ' - ' . $v['color'];
                }
            }

            $cartKey = $productId . '_' . $variantId;
            $unitPrice = !empty($prod['sale_price']) && $prod['sale_price'] < $prod['price'] ? $prod['sale_price'] : $prod['price'];

            if (isset($_SESSION['cart'][$cartKey])) {
                $_SESSION['cart'][$cartKey]['quantity'] += $quantity;
            } else {
                $_SESSION['cart'][$cartKey] = [
                    'product_id'   => $productId,
                    'variant_id'   => $variantId,
                    'name'         => $prod['name'],
                    'sku'          => $prod['sku'],
                    'thumbnail'    => $prod['thumbnail'],
                    'variant_info' => $variantInfo,
                    'price'        => $unitPrice,
                    'quantity'     => $quantity,
                    'stock'        => $prod['stock_quantity']
                ];
            }
            setFlash('success', "Đã thêm <strong>{$prod['name']}</strong> vào giỏ hàng thành công!");
        }
        redirect(SITE_URL . '/index.php?page=cart');
    }

    // Cập nhật số lượng
    if ($action === 'update') {
        $cartKey = $_POST['cart_key'] ?? '';
        $newQty = max(1, (int)($_POST['quantity'] ?? 1));
        if (isset($_SESSION['cart'][$cartKey])) {
            $_SESSION['cart'][$cartKey]['quantity'] = $newQty;
            setFlash('info', 'Đã cập nhật số lượng giỏ hàng.');
        }
        redirect(SITE_URL . '/index.php?page=cart');
    }

    // Xóa khỏi giỏ
    if ($action === 'remove') {
        $cartKey = $_POST['cart_key'] ?? '';
        if (isset($_SESSION['cart'][$cartKey])) {
            unset($_SESSION['cart'][$cartKey]);
            setFlash('warning', 'Đã xóa sản phẩm khỏi giỏ hàng.');
        }
        redirect(SITE_URL . '/index.php?page=cart');
    }

    // Áp dụng mã giảm giá
    if ($action === 'apply_coupon') {
        $code = trim(strtoupper($_POST['coupon_code'] ?? ''));
        $stmt = $conn->prepare("SELECT * FROM coupons WHERE code = ? AND status = 1 AND NOW() BETWEEN start_date AND end_date");
        $stmt->execute([$code]);
        $coupon = $stmt->fetch();

        if ($coupon) {
            $_SESSION['applied_coupon'] = $coupon;
            setFlash('success', "Áp dụng mã giảm giá <strong>{$code}</strong> thành công!");
        } else {
            unset($_SESSION['applied_coupon']);
            setFlash('danger', 'Mã giảm giá không hợp lệ hoặc đã hết hạn!');
        }
        redirect(SITE_URL . '/index.php?page=cart');
    }

    // Xóa mã giảm giá
    if ($action === 'remove_coupon') {
        unset($_SESSION['applied_coupon']);
        setFlash('info', 'Đã hủy mã giảm giá.');
        redirect(SITE_URL . '/index.php?page=cart');
    }
}

// Tính toán tổng tiền
$subtotal = 0;
foreach ($_SESSION['cart'] as $item) {
    $subtotal += $item['price'] * $item['quantity'];
}

$discount = 0;
if (isset($_SESSION['applied_coupon'])) {
    $cp = $_SESSION['applied_coupon'];
    if ($subtotal >= $cp['min_order_amount']) {
        if ($cp['discount_type'] === 'percentage') {
            $discount = ($subtotal * $cp['discount_value']) / 100;
            if (!empty($cp['max_discount_amount'])) {
                $discount = min($discount, $cp['max_discount_amount']);
            }
        } else {
            $discount = $cp['discount_value'];
        }
    }
}

$shipping = ($subtotal >= 500000 || empty($_SESSION['cart'])) ? 0 : 30000;
$grandTotal = max(0, $subtotal - $discount + $shipping);

$pageTitle = 'Giỏ Hàng Của Bạn – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-4">
    <h3 class="fw-bold mb-3 text-uppercase"><i class="bi bi-cart3 text-danger me-2"></i>Giỏ Hàng Thể Thao</h3>

    <?php if (empty($_SESSION['cart'])): ?>
        <div class="card p-5 text-center bg-white border-0 shadow-sm">
            <div class="display-3 text-muted mb-3"><i class="bi bi-cart-x"></i></div>
            <h4 class="fw-bold">Giỏ hàng của bạn đang trống!</h4>
            <p class="text-muted">Chưa có đồ thể thao nào được chọn. Hãy khám phá ngay các mẫu áo, giày cực chất!</p>
            <div class="mt-3">
                <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-danger btn-lg px-4 fw-bold">
                    Khám phá sản phẩm ngay <i class="bi bi-arrow-right ms-2"></i>
                </a>
            </div>
        </div>
    <?php else: ?>
        <div class="row g-4">
            <!-- Danh sách sản phẩm -->
            <div class="col-lg-8">
                <div class="card border-0 shadow-sm bg-white p-3">
                    <div class="table-responsive">
                        <table class="table align-middle">
                            <thead class="table-light">
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th>Đơn giá</th>
                                    <th style="width: 130px;">Số lượng</th>
                                    <th>Thành tiền</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($_SESSION['cart'] as $key => $item): ?>
                                    <tr>
                                        <td>
                                            <div class="d-flex align-items-center gap-3">
                                                <img src="<?= htmlspecialchars($item['thumbnail']) ?>" class="rounded border" style="width: 65px; height: 65px; object-fit: cover;">
                                                <div>
                                                    <a href="<?= SITE_URL ?>/index.php?page=product-detail&id=<?= $item['product_id'] ?>" class="text-dark fw-bold text-decoration-none">
                                                        <?= htmlspecialchars($item['name']) ?>
                                                    </a>
                                                    <div class="small text-muted">Phân loại: <span class="badge bg-light text-dark border"><?= htmlspecialchars($item['variant_info']) ?></span></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="fw-bold text-dark"><?= formatPrice($item['price']) ?></td>
                                        <td>
                                            <form action="<?= SITE_URL ?>/index.php?page=cart" method="POST" class="d-flex align-items-center gap-1">
                                                <input type="hidden" name="action" value="update">
                                                <input type="hidden" name="cart_key" value="<?= $key ?>">
                                                <input type="number" name="quantity" class="form-control form-control-sm text-center" 
                                                       value="<?= $item['quantity'] ?>" min="1" max="<?= $item['stock'] ?>" onchange="this.form.submit()">
                                            </form>
                                        </td>
                                        <td class="fw-bold text-danger"><?= formatPrice($item['price'] * $item['quantity']) ?></td>
                                        <td>
                                            <form action="<?= SITE_URL ?>/index.php?page=cart" method="POST" onsubmit="return confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ?');">
                                                <input type="hidden" name="action" value="remove">
                                                <input type="hidden" name="cart_key" value="<?= $key ?>">
                                                <button type="submit" class="btn btn-sm text-danger border-0 p-0">
                                                    <i class="bi bi-trash fs-5"></i>
                                                </button>
                                            </form>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                    <div class="d-flex justify-content-between mt-3">
                        <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-outline-secondary btn-sm">
                            <i class="bi bi-arrow-left me-1"></i> Tiếp tục mua hàng
                        </a>
                    </div>
                </div>
            </div>

            <!-- Tóm tắt đơn hàng & Mã giảm giá -->
            <div class="col-lg-4">
                <div class="card border-0 shadow-sm bg-white p-4">
                    <h5 class="fw-bold mb-3 border-bottom pb-2">Tóm Tắt Đơn Hàng</h5>

                    <!-- Form áp dụng mã giảm giá -->
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Mã Khuyến Mãi / Voucher:</label>
                        <?php if (isset($_SESSION['applied_coupon'])): ?>
                            <div class="alert alert-success d-flex justify-content-between align-items-center p-2 mb-0">
                                <div>
                                    <i class="bi bi-check-circle-fill me-1"></i> Mã: <strong><?= htmlspecialchars($_SESSION['applied_coupon']['code']) ?></strong>
                                </div>
                                <form action="<?= SITE_URL ?>/index.php?page=cart" method="POST" class="m-0">
                                    <input type="hidden" name="action" value="remove_coupon">
                                    <button type="submit" class="btn btn-sm btn-outline-danger py-0 px-2">Xóa</button>
                                </form>
                            </div>
                        <?php else: ?>
                            <form action="<?= SITE_URL ?>/index.php?page=cart" method="POST" class="input-group">
                                <input type="hidden" name="action" value="apply_coupon">
                                <input type="text" name="coupon_code" class="form-control form-control-sm text-uppercase" placeholder="Nhập SPORT10, FREESHIP...">
                                <button type="submit" class="btn btn-danger btn-sm px-3">Áp dụng</button>
                            </form>
                        <?php endif; ?>
                    </div>

                    <div class="d-flex justify-content-between mb-2 small">
                        <span class="text-muted">Tạm tính:</span>
                        <span class="fw-bold"><?= formatPrice($subtotal) ?></span>
                    </div>

                    <?php if ($discount > 0): ?>
                        <div class="d-flex justify-content-between mb-2 small text-success">
                            <span>Giảm giá voucher:</span>
                            <span class="fw-bold">-<?= formatPrice($discount) ?></span>
                        </div>
                    <?php endif; ?>

                    <div class="d-flex justify-content-between mb-2 small">
                        <span class="text-muted">Phí vận chuyển:</span>
                        <span class="fw-bold">
                            <?= $shipping === 0 ? '<span class="text-success">Miễn phí</span>' : formatPrice($shipping) ?>
                        </span>
                    </div>

                    <hr>

                    <div class="d-flex justify-content-between mb-4">
                        <span class="fw-bold fs-5">Tổng cộng:</span>
                        <span class="fw-bold fs-4 text-danger"><?= formatPrice($grandTotal) ?></span>
                    </div>

                    <a href="<?= SITE_URL ?>/index.php?page=checkout" class="btn btn-danger btn-lg w-100 fw-bold">
                        TIẾN HÀNH ĐẶT HÀNG <i class="bi bi-arrow-right ms-2"></i>
                    </a>
                </div>
            </div>
        </div>
    <?php endif; ?>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
