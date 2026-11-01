import React, { useState } from 'react';
import { Product, Category, Brand } from '../types';
import { Filter, RotateCcw, Heart, ChevronRight, SlidersHorizontal, Search } from 'lucide-react';

interface Props {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  selectedCategory: number | null;
  onSelectCategory: (id: number | null) => void;
  wishlistIds: number[];
  onToggleWishlist: (id: number) => void;
  onSelectProduct: (id: number) => void;
  formatPrice: (p: number) => string;
  searchQuery: string;
}

export const ProductsView: React.FC<Props> = ({
  products,
  categories,
  brands,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  formatPrice,
  searchQuery,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<number | null>(null);
  const [sortOption, setSortOption] = useState<'newest' | 'price_asc' | 'price_desc' | 'sales'>('newest');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Lọc sản phẩm
  const filteredProducts = products.filter((p) => {
    // 1. Lọc theo danh mục
    if (selectedCategory !== null && p.category_id !== selectedCategory) {
      return false;
    }
    // 2. Lọc theo thương hiệu
    if (selectedBrand !== null && p.brand_id !== selectedBrand) {
      return false;
    }
    // 3. Lọc theo từ khóa tìm kiếm
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchDesc = p.short_description.toLowerCase().includes(q);
      if (!matchName && !matchSku && !matchDesc) return false;
    }
    // 4. Lọc theo giá
    const actualPrice = p.sale_price || p.price;
    if (minPrice !== '' && actualPrice < parseFloat(minPrice)) {
      return false;
    }
    if (maxPrice !== '' && actualPrice > parseFloat(maxPrice)) {
      return false;
    }
    return true;
  });

  // Sắp xếp
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const priceA = a.sale_price || a.price;
    const priceB = b.sale_price || b.price;
    if (sortOption === 'price_asc') return priceA - priceB;
    if (sortOption === 'price_desc') return priceB - priceA;
    if (sortOption === 'sales') return b.sales_count - a.sales_count;
    return b.id - a.id;
  });

  const handleResetFilters = () => {
    onSelectCategory(null);
    setSelectedBrand(null);
    setMinPrice('');
    setMaxPrice('');
    setSortOption('newest');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Tiêu đề & Công cụ Sort */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-900 border border-stone-800">
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
            <span>
              {selectedCategory
                ? categories.find((c) => c.id === selectedCategory)?.name
                : searchQuery
                ? `Kết quả tìm kiếm: "${searchQuery}"`
                : 'Tất Cả Sản Phẩm Thể Thao'}
            </span>
            <span className="text-xs bg-red-600/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-mono">
              {sortedProducts.length} món
            </span>
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Trang phục, giày thể thao và phụ kiện thi đấu chính hãng
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Nút bật bộ lọc mobile */}
          <button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="sm:hidden flex items-center gap-1.5 px-3 py-2 bg-stone-800 text-stone-200 text-xs font-semibold rounded-xl border border-stone-700 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-red-500" />
            Bộ lọc
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <span className="text-xs text-stone-400 whitespace-nowrap hidden sm:inline">Sắp xếp:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="bg-stone-950 border border-stone-700 text-xs text-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500 w-full sm:w-auto cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
              <option value="sales">Bán chạy nhất</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* BỘ LỌC BÊN TRÁI (Desktop + Mobile Drawer) */}
        <aside
          className={`lg:block ${
            showMobileFilter ? 'block' : 'hidden'
          } space-y-6 lg:col-span-1`}
        >
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-6 sticky top-28">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <div className="flex items-center gap-2 font-bold text-sm text-white uppercase tracking-tight">
                <Filter className="w-4 h-4 text-red-500" />
                Bộ Lọc Tìm Kiếm
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
              </button>
            </div>

            {/* 1. Lọc Danh Mục */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
                Danh Mục
              </label>
              <div className="space-y-1">
                <button
                  onClick={() => onSelectCategory(null)}
                  className={`w-full text-left text-xs px-3 py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-between ${
                    selectedCategory === null
                      ? 'bg-red-600 text-white font-bold'
                      : 'text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  <span>Tất cả danh mục</span>
                  <span className="text-[10px] opacity-75">{products.length}</span>
                </button>
                {categories.map((c) => {
                  const count = products.filter((p) => p.category_id === c.id).length;
                  return (
                    <button
                      key={c.id}
                      onClick={() => onSelectCategory(c.id)}
                      className={`w-full text-left text-xs px-3 py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-between ${
                        selectedCategory === c.id
                          ? 'bg-red-600 text-white font-bold'
                          : 'text-stone-300 hover:bg-stone-800'
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-[10px] opacity-75">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Lọc Thương Hiệu */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
                Thương Hiệu
              </label>
              <select
                value={selectedBrand || ''}
                onChange={(e) => setSelectedBrand(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full bg-stone-950 border border-stone-700 text-xs text-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="">-- Tất cả thương hiệu --</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Lọc Khoảng Giá */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block">
                Khoảng Giá (VNĐ)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Từ (VNĐ)"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bg-stone-950 border border-stone-700 text-xs text-stone-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-red-500"
                />
                <input
                  type="number"
                  placeholder="Đến (VNĐ)"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-stone-950 border border-stone-700 text-xs text-stone-200 rounded-xl px-2.5 py-2 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* LƯỚI SẢN PHẨM BÊN PHẢI */}
        <main className="lg:col-span-3">
          {sortedProducts.length === 0 ? (
            <div className="p-12 rounded-2xl bg-stone-900 border border-stone-800 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-800 text-stone-500 flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white">Không tìm thấy sản phẩm phù hợp</h3>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                Hãy thử nới lỏng khoảng giá, thay đổi từ khóa tìm kiếm hoặc chọn danh mục khác.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {sortedProducts.map((p) => {
                const isWish = wishlistIds.includes(p.id);
                const discountPercent = p.sale_price
                  ? Math.round(((p.price - p.sale_price) / p.price) * 100)
                  : 0;

                return (
                  <div
                    key={p.id}
                    className="group rounded-2xl bg-stone-900 border border-stone-800 hover:border-stone-700 overflow-hidden flex flex-col transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative aspect-square bg-stone-950 overflow-hidden">
                      {discountPercent > 0 && (
                        <span className="absolute top-2.5 left-2.5 z-10 bg-red-600 text-white font-black text-[11px] px-2 py-0.5 rounded-md shadow">
                          -{discountPercent}%
                        </span>
                      )}
                      <button
                        onClick={() => onToggleWishlist(p.id)}
                        className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-red-500 flex items-center justify-center transition backdrop-blur-sm cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${isWish ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>
                      <img
                        src={p.thumbnail}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>

                    <div className="p-4 flex-1 flex flex-col">
                      <div className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-1">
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
                            Xem <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
