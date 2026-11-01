import React, { useState } from 'react';
import { Order, Review, User } from '../types';
import { Package, Clock, CheckCircle, Truck, XCircle, ArrowRight, QrCode, Star, Check, X, MessageSquare } from 'lucide-react';

interface Props {
  orders: Order[];
  reviews?: Review[];
  currentUser?: User | null;
  onAddReview?: (productId: number, rating: number, comment: string, authorName?: string) => void;
  onCancelOrder: (orderId: number) => void;
  onNavigate: (view: string) => void;
  formatPrice: (p: number) => string;
  onViewPaymentQr?: (order: Order) => void;
}

export const OrdersView: React.FC<Props> = ({
  orders,
  reviews = [],
  currentUser,
  onAddReview,
  onCancelOrder,
  onNavigate,
  formatPrice,
  onViewPaymentQr,
}) => {
  const [reviewingItem, setReviewingItem] = useState<{
    product_id: number;
    product_name: string;
    variant_info?: string;
    order_code: string;
  } | null>(null);

  const [modalRating, setModalRating] = useState<number>(5);
  const [modalComment, setModalComment] = useState<string>('');
  const [reviewSuccessToast, setReviewSuccessToast] = useState<string | null>(null);

  const getStatusBadge = (status: Order['order_status']) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Chờ xác nhận
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Đã xác nhận
          </span>
        );
      case 'processing':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
            <Package className="w-3 h-3" /> Đang chuẩn bị hàng
          </span>
        );
      case 'shipping':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center gap-1">
            <Truck className="w-3 h-3" /> Đang giao hàng
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Đã giao thành công
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Đã hủy đơn
          </span>
        );
    }
  };

  const handleOpenReview = (it: { product_id: number; product_name: string; variant_info?: string }, orderCode: string) => {
    setReviewingItem({
      product_id: it.product_id,
      product_name: it.product_name,
      variant_info: it.variant_info,
      order_code: orderCode,
    });
    setModalRating(5);
    setModalComment('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingItem || !onAddReview) return;
    if (!modalComment.trim()) {
      alert('Vui lòng nhập nhận xét về sản phẩm!');
      return;
    }

    const reviewerName = currentUser ? currentUser.fullname : 'Khách hàng thể thao';
    onAddReview(reviewingItem.product_id, modalRating, modalComment.trim(), reviewerName);

    setReviewSuccessToast(`Đã gửi đánh giá thành công cho sản phẩm "${reviewingItem.product_name}"!`);
    setReviewingItem(null);
    setTimeout(() => {
      setReviewSuccessToast(null);
    }, 4000);
  };

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-stone-900 border border-stone-800 text-stone-500 flex items-center justify-center mx-auto">
          <Package className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white">Bạn chưa có đơn hàng nào</h2>
        <p className="text-xs text-stone-400">
          Hãy dạo quanh cửa hàng để chọn ngay những mẫu áo đá bóng và giày thể thao ưng ý nhất!
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
        >
          Mua Sắm Ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Toast thông báo đánh giá thành công */}
      {reviewSuccessToast && (
        <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2 shadow-xl animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{reviewSuccessToast}</span>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-stone-800 pb-4">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <Package className="w-5 h-5 text-red-500" />
          Lịch Sử Đơn Hàng Của Bạn ({orders.length})
        </h1>
        <button
          onClick={() => onNavigate('products')}
          className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer"
        >
          Tiếp tục mua hàng <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4">
        {orders.map((o) => {
          const isDelivered = o.order_status === 'delivered';

          return (
            <div key={o.id} className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-red-400">
                    #{o.order_code}
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {o.created_at}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(o.order_status)}
                  {(o.payment_method === 'bank_transfer' || o.payment_method === 'momo') && onViewPaymentQr && (
                    <button
                      onClick={() => onViewPaymentQr(o)}
                      className="px-2.5 py-1 bg-blue-950/60 hover:bg-blue-900 text-blue-300 text-[11px] font-bold rounded-lg border border-blue-500/30 transition flex items-center gap-1 cursor-pointer"
                    >
                      <QrCode className="w-3 h-3 text-blue-400" />
                      <span>Mã QR MB Bank</span>
                    </button>
                  )}
                  {o.order_status === 'pending' && (
                    <button
                      onClick={() => {
                        if (confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) {
                          onCancelOrder(o.id);
                        }
                      }}
                      className="px-2.5 py-1 bg-stone-800 hover:bg-red-950 text-red-400 text-[11px] font-bold rounded-lg border border-red-500/30 transition cursor-pointer"
                    >
                      Hủy đơn
                    </button>
                  )}
                </div>
              </div>

              {/* Thông báo giao thành công & mời đánh giá */}
              {isDelivered && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs flex items-center justify-between gap-2 text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Đơn hàng đã giao thành công. Bạn hãy để lại đánh giá cho các sản phẩm đã nhận nhé!</span>
                  </div>
                </div>
              )}

              {/* Chi tiết mặt hàng kèm nút Đánh giá khi đã giao thành công */}
              <div className="space-y-3">
                {o.items.map((it) => {
                  // Kiểm tra xem sản phẩm này đã được người dùng đánh giá chưa
                  const existingReview = reviews.find(
                    (r) =>
                      r.product_id === it.product_id &&
                      (currentUser ? r.user_id === currentUser.id : r.fullname === o.customer_name)
                  );

                  return (
                    <div
                      key={it.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-stone-950/60 border border-stone-800/80 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-stone-200 text-sm block sm:inline">
                          {it.product_name}
                        </span>
                        <span className="text-stone-400 sm:ml-2">
                          ({it.variant_info} x {it.quantity})
                        </span>
                        <div className="font-mono font-bold text-stone-300 mt-0.5 sm:mt-0">
                          {formatPrice(it.total_price)}
                        </div>
                      </div>

                      {/* Khối đánh giá chỉ hiện khi đơn hàng đã giao thành công */}
                      {isDelivered && (
                        <div className="shrink-0 pt-1 sm:pt-0">
                          {existingReview ? (
                            <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-amber-500/20">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span>Đã đánh giá ({existingReview.rating}★)</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleOpenReview(it, o.order_code)}
                              className="px-3 py-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 text-[11px] font-bold rounded-lg border border-amber-500/40 transition flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105"
                            >
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span>Đánh Giá Sản Phẩm</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Thông tin giao hàng & Tổng tiền */}
              <div className="border-t border-stone-800 pt-3 flex flex-wrap items-center justify-between text-xs gap-2">
                <div className="text-stone-400">
                  Giao tới: <strong className="text-stone-200">{o.customer_name}</strong> - {o.customer_phone} ({o.shipping_address})
                </div>
                <div className="flex items-center gap-3">
                  {(o.payment_method === 'bank_transfer' || o.payment_method === 'momo') && (
                    o.order_status === 'pending' ? (
                      <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                        Chờ Admin duyệt tiền CK
                      </span>
                    ) : o.order_status !== 'cancelled' ? (
                      <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                        ✓ Đã nhận tiền CK (Admin duyệt)
                      </span>
                    ) : null
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-stone-400">Tổng thanh toán:</span>
                    <span className="text-base font-bold text-red-500 font-mono">
                      {formatPrice(o.grand_total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Đánh Giá Sản Phẩm Khi Đơn Hàng Giao Thành Công */}
      {reviewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-md p-6 shadow-2xl text-stone-100 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Đánh Giá Sản Phẩm Đã Mua
                </h3>
              </div>
              <button
                onClick={() => setReviewingItem(null)}
                className="text-stone-400 hover:text-white p-1 rounded transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-stone-950 rounded-xl border border-stone-800 space-y-1">
              <div className="text-xs font-bold text-white">{reviewingItem.product_name}</div>
              {reviewingItem.variant_info && (
                <div className="text-[11px] text-stone-400">Phân loại: {reviewingItem.variant_info}</div>
              )}
              <div className="text-[10px] text-stone-500 font-mono">Thuộc đơn hàng: #{reviewingItem.order_code}</div>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-stone-300 block mb-2">
                  Bạn chấm sản phẩm này mấy sao?
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setModalRating(star)}
                      className="p-1 text-2xl transition transform hover:scale-125 cursor-pointer"
                      title={`${star} sao`}
                    >
                      <span className={star <= modalRating ? 'text-amber-400' : 'text-stone-600'}>
                        ★
                      </span>
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-400 ml-2">
                    {modalRating === 5 && '5/5 - Tuyệt vời'}
                    {modalRating === 4 && '4/5 - Rất tốt'}
                    {modalRating === 3 && '3/5 - Bình thường'}
                    {modalRating === 2 && '2/5 - Tạm được'}
                    {modalRating === 1 && '1/5 - Kém'}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-300 block mb-1">
                  Nhận xét cảm nhận của bạn: <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Đánh giá về chất liệu vải, độ ôm chân, độ êm khi đá bóng hoặc tập gym..."
                  value={modalComment}
                  onChange={(e) => setModalComment(e.target.value)}
                  required
                  rows={3}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setReviewingItem(null)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-red-950 flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Gửi Đánh Giá Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
