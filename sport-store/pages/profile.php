<?php
requireLogin();
$conn = getDBConnection();
$userId = $_SESSION['user_id'];

// Cập nhật thông tin
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'update_profile') {
        $fullname = sanitize($_POST['fullname'] ?? '');
        $phone = sanitize($_POST['phone'] ?? '');

        if (!empty($fullname)) {
            $up = $conn->prepare("UPDATE users SET fullname = ?, phone = ? WHERE id = ?");
            $up->execute([$fullname, $phone, $userId]);
            $_SESSION['user_fullname'] = $fullname;
            $_SESSION['user_phone'] = $phone;
            setFlash('success', 'Thông tin cá nhân đã được cập nhật.');
        }
        redirect(SITE_URL . '/index.php?page=profile');
    }

    if ($action === 'change_password') {
        $currentPass = $_POST['current_password'] ?? '';
        $newPass = $_POST['new_password'] ?? '';
        $confirmPass = $_POST['confirm_password'] ?? '';

        $uStmt = $conn->prepare("SELECT password FROM users WHERE id = ?");
        $uStmt->execute([$userId]);
        $userRow = $uStmt->fetch();

        if (!password_verify($currentPass, $userRow['password'])) {
            setFlash('danger', 'Mật khẩu hiện tại không đúng.');
        } elseif ($newPass !== $confirmPass) {
            setFlash('danger', 'Mật khẩu mới xác nhận không khớp.');
        } elseif (strlen($newPass) < 6) {
            setFlash('danger', 'Mật khẩu mới phải từ 6 ký tự trở lên.');
        } else {
            $newHash = password_hash($newPass, PASSWORD_BCRYPT);
            $conn->prepare("UPDATE users SET password = ? WHERE id = ?")->execute([$newHash, $userId]);
            setFlash('success', 'Đổi mật khẩu thành công!');
        }
        redirect(SITE_URL . '/index.php?page=profile');
    }
}

$u = $conn->prepare("SELECT * FROM users WHERE id = ?");
$u->execute([$userId]);
$userData = $u->fetch();

$pageTitle = 'Tài Khoản Của Tôi – SPORT STORE';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="container my-4">
    <div class="row g-4">
        <!-- Cột trái: Thông tin tài khoản -->
        <div class="col-md-6">
            <div class="card border-0 shadow-sm p-4 bg-white">
                <h5 class="fw-bold mb-3 border-bottom pb-2"><i class="bi bi-person-fill text-danger me-2"></i>Thông Tin Cá Nhân</h5>
                <form action="<?= SITE_URL ?>/index.php?page=profile" method="POST">
                    <input type="hidden" name="action" value="update_profile">
                    
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Địa chỉ Email</label>
                        <input type="email" class="form-control bg-light" value="<?= htmlspecialchars($userData['email']) ?>" readonly>
                        <small class="text-muted">Email dùng làm tên đăng nhập và không thể thay đổi.</small>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Họ và tên</label>
                        <input type="text" name="fullname" class="form-control" value="<?= htmlspecialchars($userData['fullname']) ?>" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Số điện thoại</label>
                        <input type="tel" name="phone" class="form-control" value="<?= htmlspecialchars($userData['phone'] ?? '') ?>">
                    </div>

                    <button type="submit" class="btn btn-danger btn-sm px-4 fw-bold">Lưu Thay Đổi</button>
                </form>
            </div>
        </div>

        <!-- Cột phải: Đổi mật khẩu -->
        <div class="col-md-6">
            <div class="card border-0 shadow-sm p-4 bg-white">
                <h5 class="fw-bold mb-3 border-bottom pb-2"><i class="bi bi-key-fill text-danger me-2"></i>Thay Đổi Mật Khẩu</h5>
                <form action="<?= SITE_URL ?>/index.php?page=profile" method="POST">
                    <input type="hidden" name="action" value="change_password">

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Mật khẩu hiện tại</label>
                        <input type="password" name="current_password" class="form-control" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Mật khẩu mới</label>
                        <input type="password" name="new_password" class="form-control" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Xác nhận mật khẩu mới</label>
                        <input type="password" name="confirm_password" class="form-control" required>
                    </div>

                    <button type="submit" class="btn btn-outline-danger btn-sm px-4 fw-bold">Đổi Mật Khẩu</button>
                </form>
            </div>
        </div>
    </div>
</div>

<?php
require_once __DIR__ . '/../includes/footer.php';
?>
