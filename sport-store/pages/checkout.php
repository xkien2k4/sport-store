<?php
$conn = getDBConnection();

if (empty($_SESSION['cart'])) {
    setFlash('warning', 'Giỏ hàng của bạn đang trống! Vui lòng chọn sản phẩm trước khi thanh toán.');
    redirect(SITE_URL . '/index.php?page=products');
}

$user = getCurrentUser();

// Tính lại giá tiền
$subtotal = 0;
foreach ($_SESSION['cart'] as $item) {
    $subtotal += $item['price'] * $item['quantity'];
}

$discount = 0;
$couponCode = null;
if (isset($_SESSION['applied_coupon'])) {
    $cp = $_SESSION['applied_coupon'];
    if ($subtotal >= $cp['min_order_amount']) {
        $couponCode = $cp['code'];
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

$shipping = ($subtotal >= 500000) ? 0 : 30000;
$grandTotal = max(0, $subtotal - $discount + $shipping);

// Xử lý submit đơn hàng
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $csrfToken = $_POST['csrf_token'] ?? '';
    if (!verifyCsrfToken($csrfToken)) {
        die("Yêu cầu không hợp lệ (Lỗi CSRF Token). Vui lòng thử lại!");
    }

    $customerName = sanitize($_POST['customer_name'] ?? '');
    $customerEmail = sanitize($_POST['customer_email'] ?? '');
    $customerPhone = sanitize($_POST['customer_phone'] ?? '');
    $shippingAddress = sanitize($_POST['shipping_address'] ?? '');
    $paymentMethod = sanitize($_POST['payment_method'] ?? 'cod');
    $orderNote = sanitize($_POST['note'] ?? '');

    if (empty($customerName) || empty($customerPhone) || empty($shippingAddress)) {
        setFlash('danger', 'Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng!');
    } else {
        try {
            $conn->beginTransaction();

            $orderCode = generateOrderCode();
            $userId = $user ? $user['id'] : null;

            // 1. Thêm vào bảng orders
            $orderSql = "
                INSERT INTO orders (
                    order_code, user_id, customer_name, customer_email, customer_phone, 
                    shipping_address, subtotal, discount_amount, shipping_fee, grand_total, 
                    payment_method, order_status, note, coupon_code
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
            ";
            $orderStmt = $conn->prepare($orderSql);
            $orderStmt->execute([
                $orderCode, $userId, $customerName, $customerEmail, $customerPhone,
                $shippingAddress, $subtotal, $discount, $shipping, $grandTotal,
                $paymentMethod, $orderNote, $couponCode
            ]);
            $orderId = $conn->lastInsertId();

            // 2. Thêm vào bảng order_items và trừ tồn kho
            $itemStmt = $conn->prepare("
                INSERT INTO order_items (order_id, product_id, product_name, variant_info, unit_price, quantity, total_price) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $updateStockStmt = $conn->prepare("
                UPDATE products SET stock_quantity = GREATEST(0, stock_quantity - ?), sales_count = sales_count + ? 
                WHERE id = ?
            ");

            foreach ($_SESSION['cart'] as $item) {
                $totalItemPrice = $item['price'] * $item['quantity'];
                $itemStmt->execute([
                    $orderId, $item['product_id'], $item['name'], $item['variant_info'],
                    $item['price'], $item['quantity'], $totalItemPrice
                ]);
                $updateStockStmt->execute([$item['quantity'], $item['quantity'], $item['product_id']]);
            }

            // 3. Tạo bản ghi payment
            $paymentStmt = $conn->prepare("
                INSERT INTO payments (order_id, payment_method, amount, payment_status) 
                VALUES (?, ?, ?, 'unpaid')
            ");
            $paymentStmt->execute([$orderId, $paymentMethod, $grandTotal]);

            // 4. Nếu có coupon, tăng used_count
            if ($couponCode && isset($_SESSION['applied_coupon']['id'])) {
                $conn->prepare("UPDATE coupons SET used_count = used_count + 1 WHERE id = ?")
                     ->execute([$_SESSION['applied_coupon']['id']]);
            }

            $conn->commit();

            // Xóa giỏ hàng và chuyển hướng sang trang thành công
            unset($_SESSION['cart']);
            unset($_SESSION['applied_coupon']);
            $_SESSION['last_order_code'] = $orderCode;
            redirect(SITE_URL . '/index.php?page=order-success&code=' . $orderCode);

        } catch (Exception $e) {
            $conn->rollBack();
            setFlash('danger', 'Lỗi khi tạo đơn hàng: ' . $e->getMessage());
        }
    }
}

$pageTitle = 'Thanh Toán Đặt Hàng – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-4">
    <h3 class="fw-bold mb-4 text-uppercase"><i class="bi bi-shield-check text-danger me-2"></i>Thanh Toán Đơn Hàng</h3>

    <form action="<?= SITE_URL ?>/index.php?page=checkout" method="POST">
        <input type="hidden" name="csrf_token" value="<?= generateCsrfToken() ?>">

        <div class="row g-4">
            <!-- Cột trái: Thông tin nhận hàng -->
            <div class="col-lg-7">
                <div class="card border-0 shadow-sm p-4 bg-white mb-4">
                    <h5 class="fw-bold mb-3 border-bottom pb-2">1. Thông Tin Người Nhận</h5>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Họ và tên người nhận <span class="text-danger">*</span></label>
                        <input type="text" name="customer_name" class="form-control" required
                               value="<?= htmlspecialchars($user['fullname'] ?? '') ?>" placeholder="Ví dụ: Nguyễn Văn Hùng">
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Số điện thoại <span class="text-danger">*</span></label>
                            <input type="tel" name="customer_phone" class="form-control" required
                                   value="<?= htmlspecialchars($user['phone'] ?? '') ?>" placeholder="0912345678">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Email nhận hóa đơn</label>
                            <input type="email" name="customer_email" class="form-control"
                                   value="<?= htmlspecialchars($user['email'] ?? '') ?>" placeholder="email@gmail.com">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Địa chỉ giao hàng chi tiết <span class="text-danger">*</span></label>
                        <textarea name="shipping_address" class="form-control" rows="2" required 
                                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."></textarea>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Ghi chú giao hàng (nếu có)</label>
                        <input type="text" name="note" class="form-control" placeholder="Ví dụ: Giao giờ hành chính, gọi trước 15p...">
                    </div>
                </div>

                <!-- Phương thức thanh toán -->
                <div class="card border-0 shadow-sm p-4 bg-white">
                    <h5 class="fw-bold mb-3 border-bottom pb-2">2. Phương Thức Thanh Toán</h5>
                    
                    <div class="form-check p-3 border rounded mb-2">
                        <input class="form-check-input" type="radio" name="payment_method" id="pay_cod" value="cod" checked>
                        <label class="form-check-label fw-bold d-flex align-items-center gap-2" for="pay_cod">
                            <i class="bi bi-cash-stack text-success fs-5"></i>
                            Thanh toán khi nhận hàng (COD)
                        </label>
                        <small class="text-muted d-block ms-4">Bạn được kiểm tra hàng trước khi thanh toán tiền mặt cho bưu tá.</small>
                    </div>

                    <div class="form-check p-3 border rounded mb-2">
                        <input class="form-check-input" type="radio" name="payment_method" id="pay_bank" value="bank_transfer">
                        <label class="form-check-label fw-bold d-flex align-items-center gap-2" for="pay_bank">
                            <i class="bi bi-bank text-primary fs-5"></i>
                            Chuyển khoản MB Bank (Ngân hàng Quân Đội) – Quét mã VietQR
                        </label>
                        <div class="ms-4 mt-1 small text-muted">
                            <div>• Ngân hàng: <strong>MB Bank (Ngân hàng TMCP Quân Đội)</strong></div>
                            <div>• Số tài khoản: <strong class="text-danger font-monospace fs-6">0036218092005</strong></div>
                            <div>• Chủ tài khoản: <strong>SPORT STORE</strong></div>
                            <div class="text-primary mt-1"><i class="bi bi-qr-code me-1"></i> Mã QR VietQR tự động sẽ được tạo ngay sau khi bấm đặt hàng.</div>
                        </div>
                    </div>

                    <div class="form-check p-3 border rounded">
                        <input class="form-check-input" type="radio" name="payment_method" id="pay_momo" value="momo">
                        <label class="form-check-label fw-bold d-flex align-items-center gap-2" for="pay_momo">
                            <i class="bi bi-wallet2 text-danger fs-5"></i>
                            Ví điện tử Momo (Quét mã VietQR MB Bank)
                        </label>
                        <div class="ms-4 mt-1 small text-muted">
                            Mở ứng dụng Momo, chọn <strong>Quét mã QR</strong> để chuyển tiền trực tiếp đến STK MB Bank <strong>0036218092005</strong> miễn phí và tức thì.
                        </div>
                    </div>
                </div>
            </div>

            <!-- Cột phải: Xem lại giỏ hàng -->
            <div class="col-lg-5">
                <div class="card border-0 shadow-sm p-4 bg-white sticky-top" style="top: 80px;">
                    <h5 class="fw-bold mb-3 border-bottom pb-2">Đơn Hàng Của Bạn (<?= count($_SESSION['cart']) ?> món)</h5>

                    <div class="d-flex flex-column gap-2 mb-3" style="max-height: 280px; overflow-y: auto;">
                        <?php foreach ($_SESSION['cart'] as $item): ?>
                            <div class="d-flex align-items-center justify-content-between border-bottom pb-2">
                                <div class="d-flex align-items-center gap-2">
                                    <img src="<?= htmlspecialchars($item['thumbnail']) ?>" class="rounded" style="width: 45px; height: 45px; object-fit: cover;">
                                    <div>
                                        <div class="fw-bold small text-truncate" style="max-width: 180px;"><?= htmlspecialchars($item['name']) ?></div>
                                        <small class="text-muted"><?= htmlspecialchars($item['variant_info']) ?> x <?= $item['quantity'] ?></small>
                                    </div>
                                </div>
                                <div class="fw-bold text-dark small"><?= formatPrice($item['price'] * $item['quantity']) ?></div>
                            </div>
                        <?php endforeach; ?>
                    </div>

                    <div class="d-flex justify-content-between mb-2 small">
                        <span class="text-muted">Tạm tính:</span>
                        <span class="fw-bold"><?= formatPrice($subtotal) ?></span>
                    </div>

                    <?php if ($discount > 0): ?>
                        <div class="d-flex justify-content-between mb-2 small text-success">
                            <span>Giảm giá (Mã <?= htmlspecialchars($couponCode) ?>):</span>
                            <span class="fw-bold">-<?= formatPrice($discount) ?></span>
                        </div>
                    <?php endif; ?>

                    <div class="d-flex justify-content-between mb-3 small">
                        <span class="text-muted">Phí giao hàng:</span>
                        <span class="fw-bold"><?= $shipping === 0 ? '<span class="text-success">Miễn phí</span>' : formatPrice($shipping) ?></span>
                    </div>

                    <hr>

                    <div class="d-flex justify-content-between mb-4">
                        <span class="fw-bold fs-5">Tổng thanh toán:</span>
                        <span class="fw-bold fs-4 text-danger"><?= formatPrice($grandTotal) ?></span>
                    </div>

                    <button type="submit" class="btn btn-danger btn-lg w-100 fw-bold py-3">
                        <i class="bi bi-check2-circle me-1"></i> XÁC NHẬN ĐẶT HÀNG NGAY
                    </button>
                    <small class="text-muted text-center d-block mt-2">Bằng cách đặt hàng, bạn đồng ý với Điều khoản dịch vụ của SPORT STORE.</small>
                </div>
            </div>
        </div>
    </form>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
