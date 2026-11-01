<?php
$conn = getDBConnection();

if (isLoggedIn()) {
    redirect(SITE_URL);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = sanitize($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($email) || empty($password)) {
        setFlash('danger', 'Vui lòng nhập đầy đủ Email và Mật khẩu.');
    } else {
        $stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            if ($user['status'] === 'locked') {
                setFlash('danger', 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ viên.');
            } else {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_fullname'] = $user['fullname'];
                $_SESSION['user_email'] = $user['email'];
                $_SESSION['user_phone'] = $user['phone'];
                $_SESSION['user_role'] = $user['role'];

                setFlash('success', 'Đăng nhập thành công! Chào mừng ' . htmlspecialchars($user['fullname']));
                if ($user['role'] === 'admin') {
                    redirect(ADMIN_URL);
                } else {
                    redirect(SITE_URL);
                }
            }
        } else {
            setFlash('danger', 'Email hoặc mật khẩu không chính xác!');
        }
    }
}

$pageTitle = 'Đăng Nhập Tài Khoản – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-5">
    <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
            <div class="card border-0 shadow-sm p-4 p-md-5 bg-white">
                <div class="text-center mb-4">
                    <span class="sport-logo-text"><span class="text-danger">SPORT</span>STORE</span>
                    <h4 class="fw-bold mt-2">Đăng Nhập Tài Khoản</h4>
                    <p class="text-muted small">Đăng nhập để theo dõi đơn hàng và nhận ưu đãi riêng biệt</p>
                </div>

                <!-- Tài khoản mẫu để kiểm thử nhanh -->
                <div class="alert alert-info small py-2">
                    <strong>Tài khoản thử nghiệm:</strong><br>
                    • Admin: <code>admin@sportstore.vn</code> / <code>admin123</code><br>
                    • Khách: <code>khachhang@sportstore.vn</code> / <code>123456</code>
                </div>

                <form action="<?= SITE_URL ?>/index.php?page=login" method="POST">
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Địa chỉ Email</label>
                        <input type="email" name="email" class="form-control" required placeholder="nhapemail@gmail.com" value="<?= htmlspecialchars($_POST['email'] ?? '') ?>">
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Mật khẩu</label>
                        <input type="password" name="password" class="form-control" required placeholder="••••••••">
                    </div>

                    <button type="submit" class="btn btn-danger w-100 fw-bold py-2 mb-3">
                        ĐĂNG NHẬP
                    </button>
                </form>

                <div class="text-center small text-muted">
                    Chưa có tài khoản? <a href="<?= SITE_URL ?>/index.php?page=register" class="text-danger fw-bold text-decoration-none">Đăng ký ngay</a>
                </div>
            </div>
        </div>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
