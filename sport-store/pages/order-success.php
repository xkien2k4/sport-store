<?php
$conn = getDBConnection();
$orderCode = sanitize($_GET['code'] ?? '');

$stmt = $conn->prepare("SELECT * FROM orders WHERE order_code = ?");
$stmt->execute([$orderCode]);
$order = $stmt->fetch();

if (!$order) {
    redirect(SITE_URL);
}

// Lấy danh sách sản phẩm trong đơn
$itemsStmt = $conn->prepare("SELECT * FROM order_items WHERE order_id = ?");
$itemsStmt->execute([$order['id']]);
$items = $itemsStmt->fetchAll();

$pageTitle = 'Đặt Hàng Thành Công – ' . $orderCode;
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-5">
    <div class="card border-0 shadow-sm bg-white p-4 p-md-5 max-w-75 mx-auto" style="max-width: 800px;">
        <div class="text-center mb-4">
            <div class="display-3 text-success mb-2"><i class="bi bi-check-circle-fill"></i></div>
            <h2 class="fw-bold">CẢM ƠN BẠN ĐÃ ĐẶT HÀNG!</h2>
            <p class="text-muted">Đơn hàng của bạn đã được ghi nhận trên hệ thống và đang được chuẩn bị đóng gói.</p>
            <div class="badge bg-danger fs-6 p-2 font-monospace">Mã đơn hàng: <?= htmlspecialchars($order['order_code']) ?></div>
        </div>

        <?php if ($order['payment_method'] === 'bank_transfer' || $order['payment_method'] === 'momo'): ?>
            <?php $qrUrl = generateVietQrUrl($order['grand_total'], $order['order_code']); ?>
            <div id="payment-qr-container" class="card border-danger border-2 p-4 mb-4 bg-white shadow-sm">
                <div class="row align-items-center">
                    <div class="col-md-5 text-center mb-3 mb-md-0">
                        <div class="p-2 border rounded shadow-sm d-inline-block bg-white position-relative">
                            <img src="<?= $qrUrl ?>" alt="Mã QR MB Bank" class="img-fluid rounded" style="max-width: 230px;">
                            <span class="position-absolute top-0 start-50 translate-middle badge rounded-pill bg-danger">
                                <span class="spinner-grow spinner-grow-sm me-1" role="status" style="width: 0.5rem; height: 0.5rem;"></span>
                                Chờ chuyển khoản
                            </span>
                        </div>
                        <div class="mt-2 small text-muted">
                            <i class="bi bi-qr-code-scan text-danger me-1"></i> Quét bằng App MB Bank, mọi App Ngân hàng hoặc Momo
                        </div>
                    </div>
                    <div class="col-md-7">
                        <div class="d-flex align-items-center gap-2 mb-2">
                            <span class="badge bg-danger">MB BANK</span>
                            <span class="badge bg-primary">QUÉT MÃ VIETQR / MOMO</span>
                            <span class="badge bg-success"><i class="bi bi-lightning-charge-fill me-1"></i>SEPAY AUTO</span>
                        </div>
                        <h5 class="fw-bold text-danger mb-3">Thông Tin Chuyển Khoản MB Bank</h5>
                        
                        <table class="table table-sm table-borderless small mb-3">
                            <tr>
                                <td class="text-muted" style="width: 130px;">Ngân hàng:</td>
                                <td><strong>MB Bank (Ngân hàng TMCP Quân Đội)</strong></td>
                            </tr>
                            <tr>
                                <td class="text-muted">Số tài khoản:</td>
                                <td>
                                    <strong class="fs-5 text-danger font-monospace"><?= BANK_ACCOUNT_NUMBER ?></strong>
                                    <button class="btn btn-sm btn-outline-secondary py-0 px-2 ms-2" onclick="navigator.clipboard.writeText('<?= BANK_ACCOUNT_NUMBER ?>'); alert('Đã sao chép STK!');">Sao chép</button>
                                </td>
                            </tr>
                            <tr>
                                <td class="text-muted">Chủ tài khoản:</td>
                                <td><strong class="text-uppercase"><?= BANK_ACCOUNT_HOLDER ?></strong></td>
                            </tr>
                            <tr>
                                <td class="text-muted">Số tiền cần chuyển:</td>
                                <td><strong class="fs-5 text-danger font-monospace"><?= formatPrice($order['grand_total']) ?></strong></td>
                            </tr>
                            <tr>
                                <td class="text-muted">Nội dung chuyển:</td>
                                <td>
                                    <strong class="text-primary font-monospace">SPORT <?= htmlspecialchars($order['order_code']) ?></strong>
                                    <button class="btn btn-sm btn-outline-secondary py-0 px-2 ms-2" onclick="navigator.clipboard.writeText('SPORT <?= htmlspecialchars($order['order_code']) ?>'); alert('Đã sao chép nội dung!');">Sao chép</button>
                                </td>
                            </tr>
                        </table>

                        <div class="alert alert-warning py-2 px-3 small mb-0">
                            <i class="bi bi-info-circle-fill me-1"></i> Hệ thống SePay sẽ <strong>tự động nhận diện và cập nhật trạng thái đã thanh toán</strong> trong 3 - 5 giây ngay sau khi bạn chuyển tiền!
                        </div>
                    </div>
                </div>
            </div>

            <!-- Script tự động kiểm tra trạng thái thanh toán từ SePay Webhook -->
            <script>
            (function() {
                const orderCode = '<?= htmlspecialchars($order['order_code']) ?>';
                let checkCount = 0;
                const pollInterval = setInterval(function() {
                    checkCount++;
                    if (checkCount > 120) { // Dừng sau 5 phút nếu chưa thanh toán
                        clearInterval(pollInterval);
                        return;
                    }
                    fetch('api/check-order-payment.php?code=' + encodeURIComponent(orderCode))
                        .then(res => res.json())
                        .then(data => {
                            if (data.success && data.is_paid) {
                                clearInterval(pollInterval);
                                const container = document.getElementById('payment-qr-container');
                                if (container) {
                                    container.innerHTML = `
                                        <div class="p-4 text-center">
                                            <div class="display-4 text-success mb-2"><i class="bi bi-check-circle-fill"></i></div>
                                            <h4 class="fw-bold text-success mb-1">XÁC NHẬN THANH TOÁN THÀNH CÔNG!</h4>
                                            <p class="text-muted mb-2">Hệ thống SePay và MB Bank đã tự động xác nhận số tiền <strong>${new Intl.NumberFormat('vi-VN').format(data.grand_total)} ₫</strong>.</p>
                                            <div class="badge bg-success font-monospace p-2">Mã GD: ${data.transaction_code || 'SEPAY_MB_AUTO'}</div>
                                            <div class="mt-3">
                                                <span class="text-success small fw-semibold">Đơn hàng của bạn đã chuyển sang trạng thái: <strong>ĐÃ XÁC NHẬN</strong>.</span>
                                            </div>
                                        </div>
                                    `;
                                    container.classList.remove('border-danger');
                                    container.classList.add('border-success', 'bg-success-subtle');
                                }
                            }
                        })
                        .catch(function(err) {
                            console.log('Poll check error:', err);
                        });
                }, 2500);
            })();
            </script>
        <?php endif; ?>

        <div class="border rounded p-3 bg-light mb-4">
            <h6 class="fw-bold border-bottom pb-2 mb-3">Thông Tin Giao Hàng</h6>
            <div class="row g-2 small">
                <div class="col-sm-6"><strong>Người nhận:</strong> <?= htmlspecialchars($order['customer_name']) ?></div>
                <div class="col-sm-6"><strong>Điện thoại:</strong> <?= htmlspecialchars($order['customer_phone']) ?></div>
                <div class="col-12"><strong>Địa chỉ:</strong> <?= htmlspecialchars($order['shipping_address']) ?></div>
                <div class="col-sm-6"><strong>Hình thức thanh toán:</strong> <?= strtoupper($order['payment_method']) ?></div>
                <div class="col-sm-6"><strong>Trạng thái:</strong> <?= getOrderStatusBadge($order['order_status']) ?></div>
            </div>
        </div>

        <h6 class="fw-bold mb-3">Chi Tiết Sản Phẩm</h6>
        <div class="table-responsive mb-4">
            <table class="table table-bordered align-middle small">
                <thead class="table-light">
                    <tr>
                        <th>Sản phẩm</th>
                        <th>Phân loại</th>
                        <th>Đơn giá</th>
                        <th>Số lượng</th>
                        <th>Tổng</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($items as $item): ?>
                        <tr>
                            <td class="fw-bold"><?= htmlspecialchars($item['product_name']) ?></td>
                            <td><?= htmlspecialchars($item['variant_info'] ?? '-') ?></td>
                            <td><?= formatPrice($item['unit_price']) ?></td>
                            <td class="text-center"><?= $item['quantity'] ?></td>
                            <td class="fw-bold text-danger"><?= formatPrice($item['total_price']) ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="4" class="text-end fw-bold">Tổng thanh toán:</td>
                        <td class="fw-bold text-danger fs-6"><?= formatPrice($order['grand_total']) ?></td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <div class="d-flex justify-content-center gap-3">
            <a href="<?= SITE_URL ?>/index.php?page=products" class="btn btn-outline-danger">
                <i class="bi bi-cart3 me-1"></i> Tiếp tục mua sắm
            </a>
            <?php if (isLoggedIn()): ?>
                <a href="<?= SITE_URL ?>/index.php?page=orders" class="btn btn-danger">
                    <i class="bi bi-bag-check me-1"></i> Quản lý đơn hàng
                </a>
            <?php endif; ?>
        </div>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
