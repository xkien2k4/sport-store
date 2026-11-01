/**
 * SPORT STORE - Vanilla JavaScript cho giỏ hàng, thông báo & tương tác AJAX
 */
document.addEventListener('DOMContentLoaded', function () {
    // Tự động ẩn alert flash sau 5 giây
    const alerts = document.querySelectorAll('.alert-dismissible');
    alerts.forEach(function (alert) {
        setTimeout(function () {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });

    // Xử lý chọn size / biến thể sản phẩm
    const sizeButtons = document.querySelectorAll('.size-select-btn');
    const sizeInput = document.getElementById('selected_size');
    if (sizeButtons.length && sizeInput) {
        sizeButtons.forEach(btn => {
            btn.addEventListener('click', function () {
                sizeButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                sizeInput.value = this.dataset.size;
            });
        });
    }

    // Tăng giảm số lượng sản phẩm
    const qtyInput = document.getElementById('product_qty');
    const btnMinus = document.getElementById('btn_qty_minus');
    const btnPlus = document.getElementById('btn_qty_plus');
    if (qtyInput && btnMinus && btnPlus) {
        btnMinus.addEventListener('click', function () {
            let val = parseInt(qtyInput.value) || 1;
            if (val > 1) qtyInput.value = val - 1;
        });
        btnPlus.addEventListener('click', function () {
            let val = parseInt(qtyInput.value) || 1;
            let max = parseInt(qtyInput.getAttribute('max')) || 99;
            if (val < max) qtyInput.value = val + 1;
        });
    }
});

// Thêm sản phẩm vào danh sách yêu thích
function toggleWishlist(productId, btnElement) {
    fetch('index.php?page=wishlist_toggle&id=' + productId, {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            const icon = btnElement.querySelector('i');
            if (data.action === 'added') {
                icon.classList.remove('bi-heart');
                icon.classList.add('bi-heart-fill', 'text-danger');
            } else {
                icon.classList.remove('bi-heart-fill', 'text-danger');
                icon.classList.add('bi-heart');
            }
        } else if (data.status === 'unauthorized') {
            window.location.href = 'index.php?page=login';
        }
    })
    .catch(() => {
        alert('Có lỗi xảy ra khi cập nhật yêu thích!');
    });
}
