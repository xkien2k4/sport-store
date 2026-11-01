import React, { useState, useEffect } from 'react';
import { Product, Category, Brand, Banner } from '../types';
import { ArrowRight, Trophy, Flame, Heart, ShoppingCart, Sparkles, ChevronRight, ChevronLeft, Star, ShieldCheck, Zap } from 'lucide-react';

interface Props {
  banners: Banner[];
  categories: Category[];
  products: Product[];
  brands: Brand[];
  wishlistIds: number[];
  onToggleWishlist: (productId: number) => void;
  onSelectProduct: (productId: number) => void;
  onSelectCategory: (catId: number | null) => void;
  onNavigate: (view: string) => void;
  formatPrice: (p: number) => string;
}

export const HomeView: React.FC<Props> = ({
  banners,
  categories,
  products,
  brands,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onSelectCategory,
  onNavigate,
  formatPrice,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);

  const heroSlides = [
    {
      badge: 'BỘ SƯU TẬP MÙA GIẢI MỚI 2026',
      titleLine1: 'BÙNG NỔ NĂNG LƯỢNG',
      titleLine2: 'CHINH PHỤC ĐỈNH CAO 2026',
      desc: 'Khám phá hơn 200+ mẫu áo bóng đá các câu lạc bộ & ĐTQG mùa giải mới 2026, giày đá bóng đinh TF và trang thiết bị thể thao đỉnh cao chính hãng.',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&auto=format&fit=crop&q=80',
      tag: '🔥 HOT TREND MÙA GIẢI 2026',
      prodName: 'Áo Đấu Real Madrid & Bồ Đào Nha 24/25 - 2026',
      price: '380.000 ₫',
      oldPrice: '450.000 ₫',
      rating: '5.0',
      reviewsCount: '142',
      categoryId: 1,
      productId: 1,
    },
    {
      badge: 'GIÀY TỐC ĐỘ TF SÂN CỎ NHÂN TẠO 2026',
      titleLine1: 'BỨT PHÁ TỐC ĐỘ',
      titleLine2: 'LÀM CHỦ TRẬN ĐẤU 2026',
      desc: 'Công nghệ đệm khí Zoom Air độc quyền, đinh dăm TF bám sân cực nhạy, cổ thun ôm sát mắt cá chân chống lật và giảm chấn thương.',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&auto=format&fit=crop&q=80',
      tag: '⚡ BEST-SELLER SÂN 7 NGƯỜI',
      prodName: 'Giày Đá Bóng Nike Mercurial Superfly 9 Academy TF',
      price: '1.690.000 ₫',
      oldPrice: '1.950.000 ₫',
      rating: '4.9',
      reviewsCount: '89',
      categoryId: 2,
      productId: 5,
    },
    {
      badge: 'FITNESS & TRAINING HIỆU SUẤT CAO 2026',
      titleLine1: 'BỀN BỈ MỖI HIỆP',
      titleLine2: 'TẬP LUYỆN ĐỈNH CAO 2026',
      desc: 'Trang phục thể thao Under Armour & Nike thun lạnh co giãn 4 chiều, hỗ trợ cơ bắp, thoáng khí và khử mùi mồ hôi tối ưu khi tập gym hoặc chạy bộ.',
      image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=1200&auto=format&fit=crop&q=80',
      tag: '✨ BỘ SƯU TẬP GYM 2026',
      prodName: 'Áo Thun Tập Gym Under Armour HeatGear Compression',
      price: '450.000 ₫',
      oldPrice: '550.000 ₫',
      rating: '4.8',
      reviewsCount: '130',
      categoryId: 3,
      productId: 9,
    },
  ];

  const currentSlide = heroSlides[activeSlide] || heroSlides[0];

  // Tự động chuyển slide nhẹ nhàng sau mỗi 6 giây
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 8);
  const bestSellers = [...products].sort((a, b) => b.sales_count - a.sales_count).slice(0, 4);

  return (
    <div className="space-y-12 pb-8">
      
      {/* 1. HERO BANNER SIÊU ĐẸP MÙA GIẢI 2026 */}
      <section className="relative rounded-3xl overflow-hidden border border-stone-800 bg-stone-950 shadow-2xl">
        {/* Lớp nền ánh sáng động */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-red-950/40 via-stone-950/80 to-stone-950 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[460px]">
          
          {/* Cột trái: Tiêu đề & Thông điệp mùa giải 2026 */}
          <div className="lg:col-span-7 space-y-5 z-10">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-red-700 text-white font-extrabold text-[11px] sm:text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg shadow-red-950">
                <Flame className="w-3.5 h-3.5 fill-amber-300 text-amber-300 animate-pulse" />
                {currentSlide.badge}
              </span>
              <span className="text-[11px] font-semibold text-stone-400 hidden sm:inline-flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" /> Bản Quyền Chính Hãng
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white font-['Teko'] uppercase tracking-tight leading-[0.95]">
              {currentSlide.titleLine1} <br />
              <span className="bg-gradient-to-r from-red-500 via-orange-400 to-red-600 bg-clip-text text-transparent">
                {currentSlide.titleLine2}
              </span>
            </h1>

            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed max-w-xl">
              {currentSlide.desc}
            </p>

            {/* Các nút hành động */}
            <div className="pt-2 flex flex-wrap gap-3 items-center">
              <button
                onClick={() => onNavigate('products')}
                className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xl shadow-red-950/60 transition flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                Mua Sắm Ngay <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  onSelectCategory(currentSlide.categoryId);
                  onNavigate('products');
                }}
                className="px-6 py-3.5 bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer backdrop-blur-sm"
              >
                Khám Phá Danh Mục
              </button>
            </div>

            {/* Thanh cam kết nhanh */}
            <div className="pt-4 border-t border-stone-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-stone-400">
              <div className="flex items-center gap-1.5">
                <span className="text-red-500 font-bold">✓</span> 200+ Mẫu Áo 2026
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-red-500 font-bold">✓</span> Giày Đinh TF Sân 7
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-red-500 font-bold">✓</span> Giao Hàng Toàn Quốc
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-red-500 font-bold">✓</span> Đổi Size 15 Ngày
              </div>
            </div>
          </div>

          {/* Cột phải: KHỐI BANNER THỂ THAO ĐẸP MẮT (Thay thế hoàn toàn khoảng đen) */}
          <div className="lg:col-span-5 relative z-10 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-md group">
              {/* Hiệu ứng hào quang neon */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-red-600 via-orange-600 to-red-700 rounded-3xl blur-xl opacity-40 group-hover:opacity-70 transition duration-500 pointer-events-none" />

              {/* Khung ảnh chính */}
              <div className="relative aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden border border-red-500/40 bg-stone-900 shadow-2xl">
                <img
                  src={currentSlide.image}
                  alt={currentSlide.titleLine1}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Lớp gradient bóng mờ */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                {/* Huy hiệu góc trên */}
                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-md flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-white" />
                  {currentSlide.tag}
                </div>

                <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-md border border-stone-700">
                  GIẢM ĐẾN 40%
                </div>

                {/* Card sản phẩm nổi bật bay ở góc dưới ảnh */}
                <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-stone-950/90 backdrop-blur-md border border-stone-700/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-red-400 tracking-wider">
                      Sản phẩm tâm điểm 2026
                    </span>
                    <div className="flex items-center gap-1 text-amber-400 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{currentSlide.rating}</span>
                      <span className="text-stone-400 text-[10px]">({currentSlide.reviewsCount})</span>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-white line-clamp-1">
                    {currentSlide.prodName}
                  </h3>

                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-black text-red-500 font-mono">
                        {currentSlide.price}
                      </span>
                      <span className="text-[11px] text-stone-500 line-through font-mono">
                        {currentSlide.oldPrice}
                      </span>
                    </div>
                    <button
                      onClick={() => onSelectProduct(currentSlide.productId)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold rounded-lg transition cursor-pointer flex items-center gap-1"
                    >
                      Chi tiết <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Nút điều hướng Carousel Banner */}
              <div className="flex items-center justify-between mt-3 px-1">
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        activeSlide === idx
                          ? 'w-7 bg-red-500'
                          : 'w-2 bg-stone-700 hover:bg-stone-500'
                      }`}
                      title={`Xem banner ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                    className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-700 hover:border-red-500 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer text-xs"
                    title="Banner trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                    className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-700 hover:border-red-500 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer text-xs"
                    title="Banner tiếp theo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. DANH MỤC THỂ THAO NỔI BẬT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">
              Danh Mục Sản Phẩm Thể Thao
            </h2>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                onNavigate('products');
              }}
              className="p-4 rounded-xl bg-stone-900 border border-stone-800 hover:border-red-500/60 hover:bg-stone-800/80 transition text-center group cursor-pointer flex flex-col items-center justify-center gap-2"
            >
              <div className="w-12 h-12 rounded-xl bg-stone-800 group-hover:bg-red-600/20 text-red-500 flex items-center justify-center transition">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="font-bold text-xs text-stone-200 group-hover:text-white transition">
                {cat.name}
              </div>
              <span className="text-[11px] text-stone-400">
                Khám phá
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. SẢN PHẨM NỔI BẬT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">
              Sản Phẩm Nổi Bật Được Yêu Thích
            </h2>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            Xem thêm <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredProducts.map((p) => {
            const isWish = wishlistIds.includes(p.id);
            const discountPercent = p.sale_price
              ? Math.round(((p.price - p.sale_price) / p.price) * 100)
              : 0;

            return (
              <div
                key={p.id}
                className="group rounded-2xl bg-stone-900 border border-stone-800 hover:border-stone-700 overflow-hidden flex flex-col transition hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Thumbnail */}
                <div className="relative aspect-square bg-stone-950 overflow-hidden">
                  {discountPercent > 0 && (
                    <span className="absolute top-2.5 left-2.5 z-10 bg-red-600 text-white font-black text-[11px] px-2 py-0.5 rounded-md shadow">
                      -{discountPercent}%
                    </span>
                  )}
                  <button
                    onClick={() => onToggleWishlist(p.id)}
                    className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-red-500 flex items-center justify-center transition backdrop-blur-sm cursor-pointer"
                    title="Yêu thích"
                  >
                    <Heart className={`w-4 h-4 ${isWish ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>
                  <img
                    src={p.thumbnail}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-[11px] font-bold text-red-500 uppercase tracking-wider mb-1">
                    {p.brand_name || 'SPORT'}
                  </div>
                  <h3
                    onClick={() => onSelectProduct(p.id)}
                    className="text-xs sm:text-sm font-semibold text-stone-100 hover:text-red-400 cursor-pointer line-clamp-2 mb-2 transition"
                  >
                    {p.name}
                  </h3>

                  <div className="mt-auto pt-2">
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-base font-bold text-red-500">
                        {formatPrice(p.sale_price || p.price)}
                      </span>
                      {p.sale_price && (
                        <span className="text-xs text-stone-400 line-through">
                          {formatPrice(p.price)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-400 border-t border-stone-800/80 pt-2.5">
                      <span>Đã bán: <strong className="text-stone-300">{p.sales_count}</strong></span>
                      <button
                        onClick={() => onSelectProduct(p.id)}
                        className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        Chi tiết <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. SẢN PHẨM BÁN CHẠY NHẤT */}
      <section className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">
              Top Sản Phẩm Bán Chạy Nhất Tuần
            </h2>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
          >
            Xem tất cả
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {bestSellers.map((item, index) => (
            <div
              key={item.id}
              onClick={() => onSelectProduct(item.id)}
              className="p-3 rounded-xl bg-stone-950 border border-stone-800 hover:border-amber-500/50 flex items-center gap-3 cursor-pointer group transition"
            >
              <div className="relative w-16 h-16 rounded-lg bg-stone-900 overflow-hidden shrink-0">
                <span className="absolute top-0 left-0 bg-amber-500 text-black font-extrabold text-[10px] w-5 h-5 flex items-center justify-center rounded-br">
                  #{index + 1}
                </span>
                <img src={item.thumbnail} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold text-red-400 uppercase">{item.brand_name}</div>
                <div className="text-xs font-semibold text-stone-200 group-hover:text-amber-400 truncate">
                  {item.name}
                </div>
                <div className="text-xs font-bold text-red-500 mt-1">
                  {formatPrice(item.sale_price || item.price)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. THƯƠNG HIỆU THỂ THAO ĐỒNG HÀNH */}
      <section className="text-center space-y-4 pt-4">
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest">
          Thương Hiệu Thể Thao Đồng Hành
        </h3>
        <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
          {brands.map((b) => (
            <div
              key={b.id}
              className="px-6 py-3 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 font-bold text-sm tracking-wider uppercase hover:border-stone-700 hover:text-white transition"
            >
              {b.name}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
