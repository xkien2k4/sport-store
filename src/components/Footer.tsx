import React from 'react';
import { Phone, Mail, MapPin, Shield, Truck, RefreshCw, Headphones, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-950 text-stone-400 border-t border-stone-800 pt-12 pb-6 mt-16 text-xs">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Cam kết & Giá trị cốt lõi */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-10 border-b border-stone-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-900/50 border border-stone-800">
            <Truck className="w-8 h-8 text-red-500 shrink-0" />
            <div>
              <div className="font-bold text-white text-sm">Giao Hàng Toàn Quốc</div>
              <div className="text-stone-400 text-[11px]">Kiểm tra và thanh toán COD</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-900/50 border border-stone-800">
            <Shield className="w-8 h-8 text-red-500 shrink-0" />
            <div>
              <div className="font-bold text-white text-sm">100% Chính Hãng</div>
              <div className="text-stone-400 text-[11px]">Cam kết chất lượng đạt chuẩn</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-900/50 border border-stone-800">
            <RefreshCw className="w-8 h-8 text-red-500 shrink-0" />
            <div>
              <div className="font-bold text-white text-sm">Đổi Trả 15 Ngày</div>
              <div className="text-stone-400 text-[11px]">Thủ tục đổi size nhanh gọn</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-900/50 border border-stone-800">
            <Headphones className="w-8 h-8 text-red-500 shrink-0" />
            <div>
              <div className="font-bold text-white text-sm">Hỗ Trợ Tận Tâm 24/7</div>
              <div className="text-stone-400 text-[11px]">Tư vấn thể thao chuyên nghiệp</div>
            </div>
          </div>
        </div>

        {/* Cột thông tin chân trang */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-10 border-b border-stone-800">
          {/* Cột 1: Thông tin thương hiệu */}
          <div className="space-y-3">
            <div className="flex items-baseline">
              <span className="text-2xl font-black text-red-600 font-['Teko'] uppercase">SPORT</span>
              <span className="text-2xl font-black text-white font-['Teko'] uppercase">STORE</span>
            </div>
            <p className="leading-relaxed text-stone-400">
              Hệ thống bán lẻ trang phục và dụng cụ thể thao uy tín hàng đầu. Phục vụ đam mê bóng đá, chạy bộ, thể hình và tập luyện của người Việt.
            </p>
            <div className="space-y-1.5 text-stone-300">
              <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" /> 171 Phan Đăng Lưu, Kiến An, Hải Phòng</div>
              <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-red-500 shrink-0" /> Hotline: 1900 8899 (8h00 - 22h00)</div>
              <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-red-500 shrink-0" /> hotro@sportstore.vn</div>
            </div>
          </div>

          {/* Cột 2: Danh mục mua sắm */}
          <div>
            <h4 className="font-bold text-white text-sm uppercase mb-3 border-l-2 border-red-500 pl-2">
              Danh Mục Sản Phẩm
            </h4>
            <ul className="space-y-2">
              <li><a href="#products" className="hover:text-white transition">Áo bóng đá CLB & Đội tuyển</a></li>
              <li><a href="#products" className="hover:text-white transition">Giày đá bóng sân cỏ nhân tạo</a></li>
              <li><a href="#products" className="hover:text-white transition">Giày chạy bộ marathon êm chân</a></li>
              <li><a href="#products" className="hover:text-white transition">Quần áo tập gym & yoga thoáng khí</a></li>
              <li><a href="#products" className="hover:text-white transition">Balo & túi trống tập gym</a></li>
            </ul>
          </div>

          {/* Cột 3: Chính sách khách hàng */}
          <div>
            <h4 className="font-bold text-white text-sm uppercase mb-3 border-l-2 border-red-500 pl-2">
              Chính Sách & Hỗ Trợ
            </h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition">Hướng dẫn chọn size giày và áo</a></li>
              <li><a href="#" className="hover:text-white transition">Chính sách vận chuyển & COD</a></li>
              <li><a href="#" className="hover:text-white transition">Chính sách bảo hành và đổi trả 15 ngày</a></li>
              <li><a href="#" className="hover:text-white transition">Bảo mật thông tin khách hàng</a></li>
              <li><a href="#" className="hover:text-white transition">Quy chế hoạt động sàn TMĐT</a></li>
            </ul>
          </div>

          {/* Cột 4: Nhận tin & Phương thức thanh toán */}
          <div>
            <h4 className="font-bold text-white text-sm uppercase mb-3 border-l-2 border-red-500 pl-2">
              Nhận Ưu Đãi Độc Quyền
            </h4>
            <p className="text-stone-400 mb-3">Đăng ký email để nhận voucher giảm 10% cho đơn hàng đầu tiên!</p>
            <div className="flex gap-1.5 mb-4">
              <input
                type="email"
                placeholder="Nhập email của bạn..."
                className="bg-stone-900 border border-stone-700 text-xs text-white rounded-lg px-3 py-2 flex-1 focus:outline-none focus:border-red-500"
              />
              <button className="bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-2 rounded-lg transition cursor-pointer">
                Đăng ký
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-stone-400">Thanh toán:</span>
              <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded font-mono text-[10px]">COD</span>
              <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded font-mono text-[10px]">Chuyển Khoản</span>
              <span className="bg-stone-800 text-stone-300 px-2 py-0.5 rounded font-mono text-[10px]">Momo</span>
            </div>
          </div>
        </div>

        {/* Bản quyền */}
        <div className="pt-6 text-center text-[11px] text-stone-400">
          &copy; {new Date().getFullYear()} <strong>SPORT STORE – Cửa Hàng Thể Thao Trực Tuyến</strong>. Tất cả quyền được bảo lưu.
        </div>

      </div>
    </footer>
  );
};
