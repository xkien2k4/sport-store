import React, { useState } from 'react';
import { CartItem, Coupon } from '../types';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft, Tag, Check, AlertCircle } from 'lucide-react';

interface Props {
  cart: CartItem[];
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onApplyCoupon: (code: string) => boolean;
  onRemoveCoupon: () => void;
  onNavigate: (view: string) => void;
  formatPrice: (p: number) => string;
}

export const CartView: React.FC<Props> = ({
  cart,
  coupons,
  appliedCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onRemoveCoupon,
  onNavigate,
  formatPrice,
}) => {
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  let discountAmount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.min_order_amount) {
    if (appliedCoupon.discount_type === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.discount_value) / 100;
      if (appliedCoupon.max_discount_amount) {
        discountAmount = Math.min(discountAmount, appliedCoupon.max_discount_amount);
      }
    } else {
      discountAmount = appliedCoupon.discount_value;
    }
  }

  const shippingFee = subtotal >= 500000 || cart.length === 0 ? 0 : 30000;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponCodeInput.trim()) return;
    const ok = onApplyCoupon(couponCodeInput.trim().toUpperCase());
    if (!ok) {
      setCouponError('Mã giảm giá không hợp lệ hoặc không đủ điều kiện.');
    } else {
      setCouponCodeInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-stone-900 border border-stone-800 text-stone-500 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white">Giỏ hàng của bạn đang trống</h2>
        <p className="text-xs text-stone-400">
          Chưa có đồ thể thao nào được chọn. Hãy khám phá ngay các mẫu áo, giày đá bóng cực chất!
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-red-900/40 inline-flex items-center gap-2"
        >
          Khám phá sản phẩm ngay <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between border-b border-stone-800 pb-4">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-red-500" />
          Giỏ Hàng Của Bạn ({cart.length} món)
        </h1>
        <button
          onClick={() => onNavigate('products')}
          className="text-xs text-stone-400 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Tiếp tục mua sắm
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cột trái: Danh sách mặt hàng */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover bg-stone-950 border border-stone-800 shrink-0"
                />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-stone-100 line-clamp-1">
                    {item.name}
                  </h3>
                  <div className="text-[11px] text-stone-400 mt-0.5">
                    Phân loại: <span className="text-red-400 font-medium">{item.variant_info}</span>
                  </div>
                  <div className="text-xs font-bold text-stone-200 mt-1 sm:hidden">
                    {formatPrice(item.price)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                <div className="text-xs font-bold text-stone-200 hidden sm:block">
                  {formatPrice(item.price)}
                </div>

                {/* Điều chỉnh số lượng */}
                <div className="flex items-center border border-stone-700 rounded-lg bg-stone-950 overflow-hidden">
                  <button
                    onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    className="w-7 h-7 flex items-center justify-center text-stone-400 hover:bg-stone-800 transition cursor-pointer text-xs font-bold"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-mono font-bold text-white">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, Math.min(item.stock, item.quantity + 1))}
                    className="w-7 h-7 flex items-center justify-center text-stone-400 hover:bg-stone-800 transition cursor-pointer text-xs font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="text-xs font-bold text-red-500 font-mono w-24 text-right">
                  {formatPrice(item.price * item.quantity)}
                </div>

                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="p-1.5 text-stone-500 hover:text-red-500 rounded-lg hover:bg-stone-800 transition cursor-pointer"
                  title="Xóa khỏi giỏ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cột phải: Mã giảm giá & Tóm tắt thanh toán */}
        <div className="space-y-4">
          
          {/* Box Voucher */}
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Tag className="w-4 h-4 text-red-500" />
              Mã Giảm Giá / Voucher
            </div>

            {appliedCoupon ? (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>
                    Mã <strong>{appliedCoupon.code}</strong> (
                    {appliedCoupon.discount_type === 'percentage'
                      ? `-${appliedCoupon.discount_value}%`
                      : `-${formatPrice(appliedCoupon.discount_value)}`}
                    )
                  </span>
                </div>
                <button
                  onClick={onRemoveCoupon}
                  className="text-xs text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="SPORT10, FREESHIP..."
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value)}
                    className="flex-1 bg-stone-950 border border-stone-700 text-xs text-white rounded-xl px-3 py-2 uppercase font-mono focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
                {couponError && (
                  <p className="text-[11px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {couponError}
                  </p>
                )}
                <div className="text-[11px] text-stone-400">
                  Gợi ý: <span className="font-mono text-red-400">SPORT10</span> (giảm 10%), <span className="font-mono text-red-400">FREESHIP</span> (giảm 30K)
                </div>
              </form>
            )}
          </div>

          {/* Box Tóm Tắt */}
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-stone-800 pb-2">
              Tóm Tắt Đơn Hàng
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-stone-300">
                <span>Tạm tính:</span>
                <span className="font-mono font-bold">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Giảm giá voucher:</span>
                  <span className="font-mono font-bold">-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-stone-300">
                <span>Phí vận chuyển:</span>
                <span className="font-mono font-bold">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-400 font-bold">Miễn phí</span>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>
            </div>

            <div className="border-t border-stone-800 pt-3 flex items-baseline justify-between">
              <span className="text-sm font-bold text-white uppercase">Tổng Thanh Toán:</span>
              <span className="text-xl font-black text-red-500 font-mono">
                {formatPrice(grandTotal)}
              </span>
            </div>

            <button
              onClick={() => onNavigate('checkout')}
              className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-900/40 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              Tiến Hành Đặt Hàng <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
