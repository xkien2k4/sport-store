import React, { useState } from 'react';
import { Product, Review, User } from '../types';
import { Star, ShieldCheck, Truck, RefreshCw, Heart, ShoppingBag, Check, ArrowLeft, MessageSquare } from 'lucide-react';

interface Props {
  product: Product;
  reviews: Review[];
  currentUser: User | null;
  wishlistIds: number[];
  onToggleWishlist: (id: number) => void;
  onAddToCart: (product: Product, variantId?: number, variantInfo?: string, quantity?: number) => void;
  onAddReview: (productId: number, rating: number, comment: string, authorName?: string) => void;
  onBack: () => void;
  formatPrice: (p: number) => string;
}

export const ProductDetailView: React.FC<Props> = ({
  product,
  reviews,
  currentUser,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onAddReview,
  onBack,
  formatPrice,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<number | undefined>(
    product.variants && product.variants.length > 0 ? product.variants[0].id : undefined
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'reviews'>('desc');
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [addedToast, setAddedToast] = useState(false);
  const [reviewSuccessToast, setReviewSuccessToast] = useState(false);

  const isWish = wishlistIds.includes(product.id);
  const selectedVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock_quantity;

  const productReviews = reviews.filter((r) => r.product_id === product.id && r.status === 'approved');
  const avgRating =
    productReviews.length > 0
      ? (productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length).toFixed(1)
      : '5.0';

  const handleAddToCart = () => {
    const variantInfo = selectedVariant
      ? `${selectedVariant.size} - ${selectedVariant.color}`
      : 'Tiêu chuẩn';
    onAddToCart(product, selectedVariantId, variantInfo, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const author = currentUser ? currentUser.fullname : (guestName.trim() || 'Khách hàng');
    if (!reviewComment.trim()) {
      alert('Vui lòng nhập nội dung đánh giá sản phẩm!');
      return;
    }
    onAddReview(product.id, reviewRating, reviewComment.trim(), author);
    setReviewComment('');
    if (!currentUser) setGuestName('');
    setActiveTab('reviews');
    setReviewSuccessToast(true);
    setTimeout(() => setReviewSuccessToast(false), 4000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Nút quay lại */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-semibold text-stone-400 hover:text-white transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách sản phẩm
      </button>

      {/* Khối Chi Tiết Sản Phẩm */}
      <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Hình ảnh */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl bg-stone-950 overflow-hidden border border-stone-800">
            <img
              src={product.thumbnail}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.sale_price && (
              <span className="absolute top-4 left-4 bg-red-600 text-white font-black text-xs px-3 py-1 rounded-md shadow">
                GIẢM {Math.round(((product.price - product.sale_price) / product.price) * 100)}%
              </span>
            )}
            <button
              onClick={() => onToggleWishlist(product.id)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-red-500 flex items-center justify-center transition backdrop-blur-sm cursor-pointer shadow"
            >
              <Heart className={`w-5 h-5 ${isWish ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Thông tin đặt hàng */}
        <div className="space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase tracking-widest">
              <span>{product.brand_name || 'SPORT'}</span>
              <span>•</span>
              <span className="text-stone-400 font-mono">SKU: {product.sku}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-white mt-1 mb-2">
              {product.name}
            </h1>

            {/* Đánh giá sao */}
            <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition cursor-pointer"
                title="Nhấn để xem đánh giá chi tiết"
              >
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="font-bold text-white">{avgRating} / 5</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-stone-300 hover:text-red-400 transition cursor-pointer flex items-center gap-1.5 underline underline-offset-4"
              >
                <MessageSquare className="w-3.5 h-3.5 text-red-500" />
                <span>{productReviews.length} nhận xét đánh giá</span>
              </button>
              <span className="text-stone-600">|</span>
              <span className="text-stone-400">Đã bán: <strong className="text-stone-200">{product.sales_count}</strong></span>
            </div>

            {/* Khung Giá */}
            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex items-baseline gap-3 mb-6">
              <span className="text-2xl sm:text-3xl font-black text-red-500 font-mono">
                {formatPrice(product.sale_price || product.price)}
              </span>
              {product.sale_price && (
                <span className="text-sm text-stone-400 line-through font-mono">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-6">
              {product.short_description}
            </p>

            {/* Chọn Biến Thể Size / Color */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2 mb-6">
                <label className="text-xs font-bold text-stone-300 uppercase tracking-wider block">
                  Kích Thước & Màu Sắc:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariantId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                          isSelected
                            ? 'border-red-500 bg-red-600/20 text-white font-bold'
                            : 'border-stone-700 bg-stone-950 text-stone-300 hover:border-stone-500'
                        }`}
                      >
                        {v.size} - {v.color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Số lượng & Tồn kho */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-300 uppercase tracking-wider">Số Lượng</span>
                <span className="text-stone-400">
                  Kho hàng: <strong className="text-emerald-400">{currentStock}</strong> sản phẩm
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-stone-700 rounded-xl bg-stone-950 overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-stone-300 hover:bg-stone-800 transition cursor-pointer text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold font-mono text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                    className="w-10 h-10 flex items-center justify-center text-stone-300 hover:bg-stone-800 transition cursor-pointer text-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Nút Hành Động Thêm Vào Giỏ */}
          <div className="space-y-3 pt-4 border-t border-stone-800">
            {addedToast && (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                Đã thêm sản phẩm vào giỏ hàng thành công!
              </div>
            )}

            <button
              onClick={handleAddToCart}
              className="w-full py-3.5 px-6 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-900/40 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Thêm Vào Giỏ Hàng
            </button>
          </div>
        </div>

      </div>

      {/* Tabs: Mô tả chi tiết & Đánh giá */}
      <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800">
        <div className="flex border-b border-stone-800 gap-4 mb-6">
          <button
            onClick={() => setActiveTab('desc')}
            className={`pb-3 text-sm font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'desc'
                ? 'border-red-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            MÔ TẢ CHI TIẾT SẢN PHẨM
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-red-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <span>ĐÁNH GIÁ TỪ KHÁCH HÀNG</span>
            <span className="text-xs bg-stone-800 text-stone-300 px-2 py-0.5 rounded-full font-mono">
              {productReviews.length}
            </span>
          </button>
        </div>

        {activeTab === 'desc' ? (
          <div className="space-y-6">
            <div className="text-xs sm:text-sm text-stone-300 leading-relaxed space-y-4 max-w-3xl whitespace-pre-line">
              {product.description || product.short_description}
            </div>

            {/* Khối gợi ý xem đánh giá ngay trong tab mô tả */}
            <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-stone-950/60 p-4 rounded-xl border border-stone-800/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>Đánh giá từ người dùng: {avgRating} / 5</span>
                    <span className="text-stone-400 font-normal">({productReviews.length} nhận xét)</span>
                  </div>
                  <p className="text-[11px] text-stone-400">Xem nhận xét thực tế về kích thước, form dáng và chất liệu vải.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5 text-red-500" />
                Xem Đánh Giá & Viết Nhận Xét
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 max-w-3xl">
            {/* Thông báo đánh giá thành công */}
            {reviewSuccessToast && (
              <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2 shadow-lg animate-pulse">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Tuyệt vời!</strong> Đánh giá của bạn đã được kích hoạt thành công và hiển thị ngay trên sản phẩm!
                </span>
              </div>
            )}

            {/* Form đánh giá */}
            <div className="p-5 rounded-xl bg-stone-950 border border-stone-800 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  Gửi Đánh Giá Của Bạn
                </h4>
                <span className="text-[11px] text-stone-400">Đánh giá được kích hoạt và hiển thị ngay lập tức</span>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-3">
                {/* Người đánh giá */}
                {currentUser ? (
                  <div className="text-xs text-stone-300 flex items-center gap-2 bg-stone-900/60 px-3 py-2 rounded-lg border border-stone-800">
                    <span className="text-stone-400">Đánh giá với tên:</span>
                    <strong className="text-white">{currentUser.fullname}</strong>
                    <span className="text-[10px] bg-red-600/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                      Thành viên đã xác thực
                    </span>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-stone-300 block mb-1">
                      Họ và tên của bạn: <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn Nam, Trần Hải..."
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                      className="w-full bg-stone-900 border border-stone-700 text-xs text-white rounded-lg px-3 py-2 focus:outline-none focus:border-red-500"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs text-stone-300 block mb-1">Đánh giá mức độ hài lòng:</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(parseInt(e.target.value))}
                    className="w-full sm:w-auto bg-stone-900 border border-stone-700 text-xs text-white rounded-lg px-3 py-2 focus:outline-none focus:border-red-500"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ 5 sao - Rất hài lòng, sản phẩm tuyệt vời</option>
                    <option value="4">⭐⭐⭐⭐ 4 sao - Hài lòng, chất lượng tốt</option>
                    <option value="3">⭐⭐⭐ 3 sao - Bình thường, tạm ổn</option>
                    <option value="2">⭐⭐ 2 sao - Chưa ưng ý</option>
                    <option value="1">⭐ 1 sao - Kém, không hài lòng</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-stone-300 block mb-1">
                    Nhận xét chi tiết: <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    placeholder="Chia sẻ cảm nhận về form áo/giày, độ êm, chất vải, độ bền thực tế khi đá bóng hoặc tập luyện..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                    rows={3}
                    className="w-full bg-stone-900 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-md shadow-red-950 flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Đăng Đánh Giá Ngay
                  </button>
                </div>
              </form>
            </div>

            {/* Danh sách nhận xét */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between pb-1">
                <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                  Tất cả đánh giá ({productReviews.length})
                </h4>
                <div className="text-xs text-amber-400 flex items-center gap-1 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>Điểm trung bình: {avgRating} / 5</span>
                </div>
              </div>

              {productReviews.length === 0 ? (
                <div className="p-6 rounded-xl bg-stone-950 border border-stone-800 text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-stone-600 mx-auto" />
                  <p className="text-xs text-stone-400">Chưa có đánh giá nào cho sản phẩm này.</p>
                  <p className="text-[11px] text-stone-500">Hãy là người đầu tiên để lại đánh giá bằng form bên trên!</p>
                </div>
              ) : (
                productReviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center font-bold text-xs uppercase">
                          {r.fullname.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{r.fullname}</span>
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-0.5">
                              <Check className="w-2.5 h-2.5" /> Đã mua hàng
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-500">{r.created_at}</div>
                        </div>
                      </div>
                      <div className="text-amber-400 text-xs font-bold">
                        {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                      </div>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed pl-9">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
