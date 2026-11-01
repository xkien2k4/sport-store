<?php
$conn = getDBConnection();

if (isLoggedIn()) {
    redirect(SITE_URL);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullname = sanitize($_POST['fullname'] ?? '');
    $email = sanitize($_POST['email'] ?? '');
    $phone = sanitize($_POST['phone'] ?? '');
    $password = $_POST['password'] ?? '';
    $rePassword = $_POST['re_password'] ?? '';

    if (empty($fullname) || empty($email) || empty($password)) {
        setFlash('danger', 'Vui lòng điền các trường thông tin bắt buộc.');
    } elseif ($password !== $rePassword) {
        setFlash('danger', 'Mật khẩu xác nhận không trùng khớp.');
    } elseif (strlen($password) < 6) {
        setFlash('danger', 'Mật khẩu phải chứa ít nhất 6 ký tự.');
    } else {
        // Kiểm tra email đã tồn tại chưa
        $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$email]);
        if ($check->fetch()) {
            setFlash('danger', 'Email này đã được sử dụng. Vui lòng chọn email khác hoặc đăng nhập.');
        } else {
            // Mã hóa mật khẩu bằng password_hash() chuẩn bảo mật cao của PHP
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $conn->prepare("INSERT INTO users (fullname, email, phone, password, role, status) VALUES (?, ?, ?, ?, 'customer', 'active')");
            $stmt->execute([$fullname, $email, $phone, $hash]);

            setFlash('success', 'Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.');
            redirect(SITE_URL . '/index.php?page=login');
        }
    }
}

$pageTitle = 'Đăng Ký Tài Khoản – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-5">
    <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
            <div class="card border-0 shadow-sm p-4 p-md-5 bg-white">
                <div class="text-center mb-4">
                    <span class="sport-logo-text"><span class="text-danger">SPORT</span>STORE</span>
                    <h4 class="fw-bold mt-2">Đăng Ký Thành Viên</h4>
                    <p class="text-muted small">Nhận ngay voucher giảm giá 10% khi hoàn tất đăng ký</p>
                </div>

                <form action="<?= SITE_URL ?>/index.php?page=register" method="POST">
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Họ và tên <span class="text-danger">*</span></label>
                        <input type="text" name="fullname" class="form-control" required placeholder="Nguyễn Văn An" value="<?= htmlspecialchars($_POST['fullname'] ?? '') ?>">
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Email <span class="text-danger">*</span></label>
                        <input type="email" name="email" class="form-control" required placeholder="name@domain.com" value="<?= htmlspecialchars($_POST['email'] ?? '') ?>">
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Số điện thoại</label>
                        <input type="tel" name="phone" class="form-control" placeholder="0987654321" value="<?= htmlspecialchars($_POST['phone'] ?? '') ?>">
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Mật khẩu <span class="text-danger">*</span></label>
                        <input type="password" name="password" class="form-control" required placeholder="Tối thiểu 6 ký tự">
                    </div>

                    <div class="mb-4">
                        <label class="form-label small fw-bold">Xác nhận mật khẩu <span class="text-danger">*</span></label>
                        <input type="password" name="re_password" class="form-control" required placeholder="Nhập lại mật khẩu">
                    </div>

                    <button type="submit" class="btn btn-danger w-100 fw-bold py-2 mb-3">
                        TẠO TÀI KHOẢN
                    </button>
                </form>

                <div class="text-center small text-muted">
                    Đã có tài khoản? <a href="<?= SITE_URL ?>/index.php?page=login" class="text-danger fw-bold text-decoration-none">Đăng nhập</a>
                </div>
            </div>
        </div>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
