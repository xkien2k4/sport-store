# SPORT STORE – CỬA HÀNG THỂ THAO TRỰC TUYẾN

> Hệ thống website thương mại điện tử chuyên kinh doanh các sản phẩm thể thao: Áo bóng đá câu lạc bộ & đội tuyển quốc gia, Giày đá bóng & chạy bộ, Quần áo tập gym, Bóng thể thao, Phụ kiện & Dụng cụ tập luyện.
> - **Địa chỉ trụ sở:** 171 Phan Đăng Lưu, Kiến An, Hải Phòng
> - **Hotline đặt hàng & CSKH:** 1900 8899 (8h00 - 22h00)
> - **Email hỗ trợ:** `hotro@sportstore.vn`

---

## 📌 1. THÔNG TIN TÀI KHOẢN HỆ THỐNG

### 🛡️ Tài Khoản Quản Trị Viên (Admin)
- **Email:** `admin@sportstore.vn`
- **Mật khẩu:** `admin123`
- **Quyền hạn:**
  - Quản lý toàn bộ sản phẩm (Thêm, sửa, xóa, quản lý SKU, giá bán, giá sale, tồn kho, ảnh).
  - Quản lý danh mục sản phẩm (Thêm, sửa, xóa danh mục, thứ tự hiển thị).
  - Quản lý đơn hàng & duyệt nhận tiền chuyển khoản thủ công bằng tay.
  - Quản lý khách hàng (Xem danh sách, khóa / mở khóa tài khoản).
  - Quản lý mã giảm giá / Voucher (Thêm, sửa, xóa, cấu hình % hoặc tiền cố định, giới hạn lượt dùng).
  - Quản lý đánh giá sản phẩm (Duyệt / ẩn đánh giá của khách).
  - Xem báo cáo tổng quan doanh thu, top sản phẩm bán chạy, hiệu suất giao hàng.

---

### 👤 Tài Khoản Khách Hàng Thử Nghiệm (Customer)
- **Tài khoản 1:** `khachhang@sportstore.vn` / **Mật khẩu:** `123456`
- **Tài khoản 2:** `tuan.tran@gmail.com` / **Mật khẩu:** `123456`
- **Khách hàng tự đăng ký mới:**
  - Khách hàng có thể bấm nút **"Đăng ký"** trên thanh tiêu đề (Header) hoặc ngay tại trang **Thanh toán**.
  - Nhập: Họ và tên, Email, Số điện thoại, Mật khẩu (tối thiểu 6 ký tự).
  - Sau khi đăng ký thành công, tài khoản sẽ được đăng nhập tự động để khách hàng tiếp tục mua sắm và thanh toán.

---

## 💳 2. THÔNG TIN TÀI KHOẢN NGÂN HÀNG & THANH TOÁN

Hệ thống áp dụng thanh toán qua mã **VietQR** chuẩn ngân hàng:
- **Ngân hàng:** MB Bank (Ngân hàng TMCP Quân Đội)
- **Số tài khoản:** `0036218092005`
- **Chủ tài khoản:** `SPORT STORE`
- **Cú pháp chuyển khoản:** `SPORT [Mã Đơn Hàng]` (Ví dụ: `SPORT SP123456`)
- **Hình thức thanh toán hỗ trợ:**
  1. **Chuyển khoản MB Bank / Quét VietQR:** Mở App MB Bank hoặc bất kỳ App ngân hàng nào để quét mã QR tự động điền đúng số tiền và nội dung.
  2. **Ví điện tử Momo:** Quét mã VietQR MB Bank trực tiếp trên App Momo.
  3. **Thanh toán khi nhận hàng (COD):** Trả tiền mặt cho bưu tá khi giao hàng tận nơi.

### ⚙️ Quy trình duyệt tiền chuyển khoản bằng tay qua Admin:
1. Khách hàng đặt đơn hàng và chọn hình thức **Chuyển khoản MB Bank** hoặc **Momo**.
2. Khách hàng quét mã QR thanh toán tới STK MB Bank `0036218092005`.
3. Đơn hàng ban đầu có trạng thái: **Chờ xác nhận** (`pending`), trên tài khoản khách hàng hiển thị *"Chờ Admin duyệt tiền CK"*.
4. Quản trị viên (Admin) đăng nhập vào **Trang Quản Trị Hệ Thống**:
   - Tab **Dashboard**: Nhận thông báo có đơn chuyển khoản đang chờ duyệt.
   - Tab **Đơn Hàng**: Nhấn nút màu xanh **`[✓ Xác Nhận Đã Nhận Tiền]`**.
5. Đơn hàng chuyển sang trạng thái: **Đã xác nhận** (`confirmed`), khách hàng thấy nhãn xanh *"✓ Đã nhận tiền CK (Admin duyệt)"*.

---

## 🗂️ 3. QUẢN LÝ DANH MỤC & MÃ GIẢM GIÁ (TRANG QUẢN TRỊ ADMIN)

### 📁 Quản lý Danh mục Sản phẩm:
- Truy cập menu **"Quản Lý Danh Mục"** trong trang Admin.
- Danh sách 7 danh mục có sẵn:
  1. *Áo Bóng Đá* (slug: `ao-bong-da`)
  2. *Giày Thể Thao* (slug: `giay-the-thao`)
  3. *Quần Áo Tập Gym* (slug: `quan-ao-tap-gym`)
  4. *Bóng Thể Thao* (slug: `bong-the-thao`)
  5. *Găng Tay & Tất* (slug: `gang-tay-tat`)
  6. *Balo & Túi Thể Thao* (slug: `balo-tui-the-thao`)
  7. *Phụ Kiện Thể Thao* (slug: `phu-kien-the-thao`)
- **Thao tác hỗ trợ:**
  - **Thêm mới:** Nhập tên danh mục, đường dẫn slug (tự động tạo), mô tả, thứ tự hiển thị.
  - **Chỉnh sửa:** Cập nhật thông tin danh mục nhanh chóng.
  - **Xóa:** Xóa danh mục không còn kinh doanh.

### 🎟️ Quản lý Mã giảm giá (Coupons / Vouchers):
- Truy cập menu **"Mã Giảm Giá"** trong trang Admin.
- Danh sách mã giảm giá mẫu:
  - `SPORT10`: Giảm 10%, đơn tối thiểu 300.000đ, giảm tối đa 100.000đ.
  - `FREESHIP`: Giảm 30.000đ phí giao hàng, đơn tối thiểu 250.000đ.
  - `VIPSPORT`: Giảm 100.000đ trực tiếp, đơn tối thiểu 1.000.000đ.
- **Thao tác hỗ trợ:**
  - **Thêm mới:** Đặt mã code, chọn loại giảm (Phần trăm hoặc Tiền mặt VNĐ), giá trị giảm, đơn tối thiểu, mức giảm tối đa, giới hạn số lượt dùng.
  - **Chỉnh sửa:** Cập nhật tỷ lệ giảm, đơn tối thiểu hoặc giới hạn dùng.
  - **Khóa / Kích hoạt / Xóa:** Kiểm soát trạng thái áp dụng của mã trên toàn hệ thống.

---

## 💻 4. HƯỚNG DẪN CÀI ĐẶT & CHẠY BẢN PHP THUẦN TRÊN XAMPP

Mã nguồn PHP thuần nằm hoàn toàn trong thư mục: `/sport-store`.

### Yêu Cầu Môi Trường:
- XAMPP (Apache + MySQL / MariaDB + PHP >= 7.4 hoặc PHP 8.x).
- Không yêu cầu Node.js, không cần composer hay build tool.

### Các Bước Thực Hiện Chi Tiết:

1. **Khởi động XAMPP:**
   - Mở **XAMPP Control Panel**.
   - Bấm **Start** tại 2 dịch vụ: **Apache** và **MySQL**.

2. **Đặt mã nguồn vào thư mục `htdocs`:**
   - Sao chép toàn bộ thư mục `sport-store` vào đường dẫn:
     ```
     C:/xampp/htdocs/sport-store
     ```

3. **Tạo Cơ sở dữ liệu MySQL:**
   - Mở trình duyệt web và truy cập: `http://localhost/phpmyadmin`
   - Bấm vào mục **Mới (New)** ở cột bên trái để tạo cơ sở dữ liệu.
   - Nhập tên cơ sở dữ liệu: `sport_store`
   - Bảng mã (Collation): chọn `utf8mb4_unicode_ci` rồi bấm **Tạo (Create)**.

4. **Import dữ liệu mẫu (`database.sql`):**
   - Nhấp vào cơ sở dữ liệu `sport_store` vừa tạo.
   - Chọn tab **Nhập (Import)** ở thanh menu phía trên.
   - Tại mục **Chọn tệp (Browse...)**, chọn file: `C:/xampp/htdocs/sport-store/database.sql`
   - Cuộn xuống dưới cùng và bấm **Nhập (Import)**.
   - Hệ thống sẽ tạo đầy đủ các bảng (`users`, `categories`, `brands`, `products`, `product_variants`, `orders`, `order_items`, `coupons`, `reviews`, `banners`) kèm dữ liệu mẫu.

5. **Cấu hình kết nối Database (Nếu cần):**
   - Mở file `C:/xampp/htdocs/sport-store/config/database.php`.
   - Mặc định XAMPP sử dụng:
     ```php
     define('DB_HOST', 'localhost');
     define('DB_USER', 'root');
     define('DB_PASS', '');
     define('DB_NAME', 'sport_store');
     ```
   - Nếu MySQL trên máy của bạn có mật khẩu, hãy điền vào `DB_PASS`.

6. **Truy cập ứng dụng:**
   - **Giao diện Cửa hàng Khách hàng:** `http://localhost/sport-store`
   - **Giao diện Trang Quản trị (Admin):** `http://localhost/sport-store/admin`
   - Đăng nhập Admin bằng: `admin@sportstore.vn` / `admin123`.

---

## ⚡ 5. HƯỚNG DẪN CHẠY PHIÊN BẢN REACT SPA TRÊN AI STUDIO / VITE

Dự án đồng thời tích hợp phiên bản ứng dụng React SPA hiện đại (Vite + TypeScript + Tailwind CSS) để xem trước trực tiếp trên trình duyệt AI Studio.

- **Cài đặt thư viện:**
  ```bash
  npm install
  ```
- **Chạy máy chủ phát triển:**
  ```bash
  npm run dev
  ```
- **Kiểm tra cú pháp & kiểu dữ liệu (Lint):**
  ```bash
  npm run lint
  ```
- **Build đóng gói sản phẩm:**
  ```bash
  npm run build
  ```

---

## 📁 6. CẤU TRÚC THƯ MỤC DỰ ÁN

```
sport-store/
├── .env.example                # Cấu hình môi trường mẫu
├── index.html                  # File HTML chính
├── package.json                # Cấu hình dự án React/Vite
├── README.md                   # Hướng dẫn chi tiết hệ thống & cài đặt
├── src/                        # Mã nguồn React SPA
│   ├── App.tsx                 # Điều phối state chính, giỏ hàng, xác thực
│   ├── components/
│   │   ├── Header.tsx          # Header kèm nút Đăng nhập / Đăng ký
│   │   ├── Navbar.tsx          # Thanh điều hướng danh mục
│   │   ├── LoginModal.tsx      # Modal Đăng nhập & Đăng ký mới
│   │   ├── PaymentQrModal.tsx  # Modal quét mã VietQR MB Bank
│   │   ├── CheckoutView.tsx    # Trang thanh toán (bắt buộc đăng ký/đăng nhập)
│   │   ├── AdminView.tsx       # Trang quản trị đầy đủ (Dashboard, Đơn hàng, SP, Danh mục, Khách, Voucher)
│   │   ├── HomeView.tsx        # Trang chủ Sport Store
│   │   ├── ProductsView.tsx    # Danh sách & bộ lọc sản phẩm
│   │   ├── ProductDetailView.tsx # Chi tiết sản phẩm, chọn size/màu, đánh giá
│   │   ├── CartView.tsx        # Giỏ hàng & voucher
│   │   ├── OrdersView.tsx      # Lịch sử đơn hàng của khách
│   │   └── ProfileView.tsx     # Thông tin tài khoản & đăng xuất
│   ├── data/
│   │   └── initialData.ts      # Dữ liệu khởi tạo (Sản phẩm, danh mục, voucher...)
│   └── types.ts                # Định nghĩa TypeScript Interface
└── sport-store/                # MÃ NGUỒN PHP THUẦN + MYSQL PDO DÀNH CHO XAMPP
    ├── config/database.php     # Kết nối PDO MySQL
    ├── database.sql            # File SQL tạo bảng và nạp dữ liệu mẫu
    ├── admin/                  # Quản trị PHP (orders, products, categories, coupons...)
    ├── includes/               # Header, footer, auth, functions PHP
    └── index.php               # Trang chủ PHP thuần
```
