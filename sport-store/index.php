<?php
/**
 * SPORT STORE - BỘ ĐIỀU PHỐI ĐƯỜNG DẪN CHÍNH (Front Controller)
 */
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$page = $_GET['page'] ?? 'home';

// Xử lý AJAX toggle wishlist
if ($page === 'wishlist_toggle') {
    header('Content-Type: application/json');
    if (!isLoggedIn()) {
        echo json_encode(['status' => 'unauthorized']);
        exit;
    }
    $productId = (int)($_GET['id'] ?? 0);
    $userId = $_SESSION['user_id'];
    $conn = getDBConnection();

    $check = $conn->prepare("SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?");
    $check->execute([$userId, $productId]);
    if ($check->fetch()) {
        $del = $conn->prepare("DELETE FROM wishlists WHERE user_id = ? AND product_id = ?");
        $del->execute([$userId, $productId]);
        echo json_encode(['status' => 'success', 'action' => 'removed']);
    } else {
        $ins = $conn->prepare("INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)");
        $ins->execute([$userId, $productId]);
        echo json_encode(['status' => 'success', 'action' => 'added']);
    }
    exit;
}

// Xử lý đăng xuất
if ($page === 'logout') {
    session_destroy();
    session_start();
    setFlash('info', 'Bạn đã đăng xuất thành công.');
    redirect(SITE_URL . '/index.php?page=login');
}

// Định tuyến các trang khách hàng
switch ($page) {
    case 'home':
        require_once __DIR__ . '/pages/home.php';
        break;
    case 'products':
        require_once __DIR__ . '/pages/products.php';
        break;
    case 'product-detail':
        require_once __DIR__ . '/pages/product-detail.php';
        break;
    case 'cart':
        require_once __DIR__ . '/pages/cart.php';
        break;
    case 'checkout':
        require_once __DIR__ . '/pages/checkout.php';
        break;
    case 'order-success':
        require_once __DIR__ . '/pages/order-success.php';
        break;
    case 'orders':
        require_once __DIR__ . '/pages/orders.php';
        break;
    case 'order-detail':
        require_once __DIR__ . '/pages/order-detail.php';
        break;
    case 'wishlist':
        require_once __DIR__ . '/pages/wishlist.php';
        break;
    case 'login':
        require_once __DIR__ . '/pages/login.php';
        break;
    case 'register':
        require_once __DIR__ . '/pages/register.php';
        break;
    case 'profile':
        require_once __DIR__ . '/pages/profile.php';
        break;
    default:
        require_once __DIR__ . '/includes/header.php';
        require_once __DIR__ . '/includes/navbar.php';
        echo "<div class='container my-5 text-center py-5'>
                <h1 class='display-1 fw-bold text-danger font-monospace'>404</h1>
                <h2>Không tìm thấy trang yêu cầu</h2>
                <p class='text-muted'>Đường dẫn không tồn tại hoặc đã được di chuyển.</p>
                <a href='" . SITE_URL . "' class='btn btn-danger mt-3'><i class='bi bi-house me-2'></i>Về trang chủ</a>
              </div>";
        require_once __DIR__ . '/includes/footer.php';
        break;
}
