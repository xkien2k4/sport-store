</main>

<!-- Footer -->
<footer class="bg-black text-light pt-5 pb-3 border-top border-dark mt-5">
    <div class="container">
        <div class="row gy-4">
            <!-- Cột 1: Thông tin thương hiệu -->
            <div class="col-lg-4 col-md-6">
                <h5 class="sport-logo-text mb-3"><span class="text-danger">SPORT</span>STORE</h5>
                <p class="text-secondary small">
                    SPORT STORE là hệ thống bán lẻ trang phục và dụng cụ thể thao uy tín hàng đầu tại Việt Nam. Cam kết 100% sản phẩm đạt tiêu chuẩn chất lượng cao, phục vụ đam mê thể thao của bạn.
                </p>
                <div class="small text-secondary mb-2">
                    <i class="bi bi-geo-alt-fill text-danger me-2"></i> Trụ sở: 171 Phan Đăng Lưu, Kiến An, Hải Phòng
                </div>
                <div class="small text-secondary mb-2">
                    <i class="bi bi-telephone-fill text-danger me-2"></i> Hotline đặt hàng: 1900 8899 (8h00 - 22h00)
                </div>
                <div class="small text-secondary">
                    <i class="bi bi-envelope-fill text-danger me-2"></i> Email hỗ trợ: hotro@sportstore.vn
                </div>
            </div>

            <!-- Cột 2: Danh mục mua sắm -->
            <div class="col-lg-2 col-md-6">
                <h6 class="text-uppercase fw-bold text-white mb-3 border-start border-danger border-3 ps-2">Sản Phẩm</h6>
                <ul class="list-unstyled small">
                    <li class="mb-2"><a href="<?= SITE_URL ?>/index.php?page=products&category=1" class="text-secondary text-decoration-none hover-light">Áo bóng đá câu lạc bộ</a></li>
                    <li class="mb-2"><a href="<?= SITE_URL ?>/index.php?page=products&category=2" class="text-secondary text-decoration-none hover-light">Giày đá bóng sân cỏ</a></li>
                    <li class="mb-2"><a href="<?= SITE_URL ?>/index.php?page=products&category=3" class="text-secondary text-decoration-none hover-light">Quần áo tập Gym & Yoga</a></li>
                    <li class="mb-2"><a href="<?= SITE_URL ?>/index.php?page=products&category=4" class="text-secondary text-decoration-none hover-light">Bóng đá & Bóng rổ</a></li>
                    <li class="mb-2"><a href="<?= SITE_URL ?>/index.php?page=products&category=6" class="text-secondary text-decoration-none hover-light">Balo & Túi thể thao</a></li>
                </ul>
            </div>

            <!-- Cột 3: Chính sách khách hàng -->
            <div class="col-lg-3 col-md-6">
                <h6 class="text-uppercase fw-bold text-white mb-3 border-start border-danger border-3 ps-2">Chính Sách & Hỗ Trợ</h6>
                <ul class="list-unstyled small">
                    <li class="mb-2"><a href="#" class="text-secondary text-decoration-none hover-light">Chính sách đổi trả trong 15 ngày</a></li>
                    <li class="mb-2"><a href="#" class="text-secondary text-decoration-none hover-light">Chính sách bảo hành sản phẩm</a></li>
                    <li class="mb-2"><a href="#" class="text-secondary text-decoration-none hover-light">Hướng dẫn chọn size giày và áo</a></li>
                    <li class="mb-2"><a href="#" class="text-secondary text-decoration-none hover-light">Phương thức thanh toán COD</a></li>
                    <li class="mb-2"><a href="#" class="text-secondary text-decoration-none hover-light">Chính sách bảo mật thông tin</a></li>
                </ul>
            </div>

            <!-- Cột 4: Đăng ký nhận tin & Mạng xã hội -->
            <div class="col-lg-3 col-md-6">
                <h6 class="text-uppercase fw-bold text-white mb-3 border-start border-danger border-3 ps-2">Kết Nối Với Chúng Tôi</h6>
                <p class="text-secondary small">Đăng ký email để nhận mã giảm giá 10% cho đơn hàng đầu tiên!</p>
                <div class="input-group mb-3">
                    <input type="email" class="form-control form-control-sm bg-dark text-white border-secondary" placeholder="Email của bạn...">
                    <button class="btn btn-danger btn-sm" type="button">Gửi</button>
                </div>
                <div class="d-flex gap-3 fs-5">
                    <a href="#" class="text-secondary hover-light"><i class="bi bi-facebook"></i></a>
                    <a href="#" class="text-secondary hover-light"><i class="bi bi-youtube"></i></a>
                    <a href="#" class="text-secondary hover-light"><i class="bi bi-tiktok"></i></a>
                    <a href="#" class="text-secondary hover-light"><i class="bi bi-instagram"></i></a>
                </div>
            </div>
        </div>

        <hr class="border-secondary my-4">

        <div class="d-flex flex-column flex-md-row justify-content-between align-items-center small text-secondary">
            <div>&copy; <?= date('Y') ?> <strong>SPORT STORE</strong>. Tất cả quyền được bảo lưu. Phát triển trên nền tảng PHP & MySQL.</div>
            <div class="mt-2 mt-md-0">
                <span class="me-2">Chấp nhận thanh toán:</span>
                <span class="badge bg-secondary me-1">COD</span>
                <span class="badge bg-secondary me-1">Chuyển khoản</span>
                <span class="badge bg-secondary">Momo / VNPAY</span>
            </div>
        </div>
    </div>
</footer>

<!-- Bootstrap 5 Bundle JS -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<!-- Custom JS -->
<script src="<?= SITE_URL ?>/assets/js/main.js"></script>
</body>
</html>
