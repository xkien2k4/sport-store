import React, { useState, useEffect } from 'react';
import { CartItem, Coupon, User, Order } from '../types';
import { ShieldCheck, ArrowLeft, CheckCircle2, Truck, CreditCard, Banknote, Copy, Check, QrCode, AlertCircle, LogIn } from 'lucide-react';

interface Props {
  cart: CartItem[];
  currentUser: User | null;
  appliedCoupon: Coupon | null;
  onCreateOrder: (orderData: Partial<Order>) => void;
  onNavigate: (view: string) => void;
  formatPrice: (p: number) => string;
  onOpenLogin?: () => void;
}

export const CheckoutView: React.FC<Props> = ({
  cart,
  currentUser,
  appliedCoupon,
  onCreateOrder,
  onNavigate,
  formatPrice,
  onOpenLogin,
}) => {
  const [customerName, setCustomerName] = useState(currentUser?.fullname || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [shippingAddress, setShippingAddress] = useState('Số 123 Đường Cầu Giấy, Phường Dịch Vọng, Cầu Giấy, Hà Nội');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'momo'>('cod');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.fullname);
      setCustomerPhone(currentUser.phone);
      setCustomerEmail(currentUser.email);
    }
  }, [currentUser]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Khách hàng vui lòng Đăng ký tài khoản hoặc Đăng nhập để tiếp tục đặt hàng!');
      if (onOpenLogin) onOpenLogin();
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      alert('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng!');
      return;
    }

    const orderCode = 'SP' + Math.floor(100000 + Math.random() * 900000);
    onCreateOrder({
      order_code: orderCode,
      user_id: currentUser ? currentUser.id : null,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      shipping_address: shippingAddress,
      subtotal,
      discount_amount: discountAmount,
      shipping_fee: shippingFee,
      grand_total: grandTotal,
      payment_method: paymentMethod,
      order_status: 'pending',
      note,
      coupon_code: appliedCoupon ? appliedCoupon.code : undefined,
    });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between border-b border-stone-800 pb-4">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-red-500" />
          Thanh Toán Đặt Hàng
        </h1>
        <button
          onClick={() => onNavigate('cart')}
          className="text-xs text-stone-400 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Quay lại giỏ hàng
        </button>
      </div>

      {/* Cảnh báo bắt buộc đăng ký / đăng nhập */}
      {!currentUser && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-amber-300">Yêu cầu đăng ký / đăng nhập để đặt hàng</div>
              <div className="text-stone-300 text-[11px] mt-0.5">
                Quý khách vui lòng tạo tài khoản mới hoặc đăng nhập để tiếp tục thanh toán và theo dõi hành trình đơn hàng.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow cursor-pointer transition flex items-center gap-1.5 shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Đăng Ký / Đăng Nhập Ngay</span>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cột trái: Thông tin giao hàng & Phương thức thanh toán */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. Thông tin giao hàng */}
          <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-stone-800 pb-2">
              1. Thông Tin Người Nhận
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-stone-300 block mb-1">
                  Họ và tên người nhận <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-300 block mb-1">
                    Số điện thoại liên hệ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-300 block mb-1">
                    Email nhận xác nhận đơn
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-300 block mb-1">
                  Địa chỉ giao hàng chi tiết <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-300 block mb-1">
                  Ghi chú đơn hàng (Tùy chọn)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Giao sau 17h, gọi trước khi đến..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

          {/* 2. Phương thức thanh toán */}
          <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-stone-800 pb-2">
              2. Phương Thức Thanh Toán
            </h2>

            <div className="space-y-3">
              <label
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
                  paymentMethod === 'cod'
                    ? 'border-red-500 bg-red-600/10'
                    : 'border-stone-800 bg-stone-950 hover:border-stone-700'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 text-red-600 focus:ring-red-500"
                />
                <div className="flex-1">
                  <div className="font-bold text-xs text-white flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-400" />
                    Thanh toán tiền mặt khi nhận hàng (COD)
                  </div>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Kiểm tra đúng size, đúng áo, thử thoải mái trước khi thanh toán cho bưu tá.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setPaymentMethod('bank_transfer')}
                className={`p-4 rounded-xl border flex flex-col gap-3 cursor-pointer transition ${
                  paymentMethod === 'bank_transfer'
                    ? 'border-red-500 bg-red-600/10'
                    : 'border-stone-800 bg-stone-950 hover:border-stone-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="mt-1 text-red-600 focus:ring-red-500"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-xs text-white flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-blue-400" />
                      Chuyển khoản MB Bank (Ngân hàng Quân Đội) – Quét mã VietQR
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Chuyển khoản qua App MB Bank hoặc bất kỳ ứng dụng ngân hàng nào.
                    </p>
                  </div>
                </div>

                {paymentMethod === 'bank_transfer' && (
                  <div className="mt-2 p-3.5 bg-stone-900 border border-stone-800 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="p-2 bg-white rounded-xl shrink-0">
                        <img
                          src={`https://img.vietqr.io/image/MB-0036218092005-compact2.png?amount=${grandTotal}&addInfo=SPORT%20STORE&accountName=SPORT%20STORE`}
                          alt="QR MB Bank"
                          className="w-36 h-36 object-contain"
                        />
                      </div>
                      <div className="space-y-1.5 text-xs text-stone-300 flex-1">
                        <div>Ngân hàng: <strong className="text-white">MB Bank (Ngân hàng TMCP Quân Đội)</strong></div>
                        <div className="flex items-center gap-2">
                          <span>Số tài khoản:</span>
                          <strong className="text-base text-red-400 font-mono">0036218092005</strong>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText('0036218092005');
                              alert('Đã sao chép số tài khoản MB Bank: 0036218092005');
                            }}
                            className="p-1 text-stone-400 hover:text-white bg-stone-800 rounded hover:bg-stone-700 transition"
                            title="Sao chép STK"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>Chủ tài khoản: <strong className="text-white">SPORT STORE</strong></div>
                        <div>Số tiền: <strong className="text-red-400 font-mono font-bold">{formatPrice(grandTotal)}</strong></div>
                        <div className="text-[11px] text-emerald-400 font-medium pt-1">
                          ✓ Quét mã QR tự động điền đúng số tiền và số tài khoản
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </label>

              <label
                onClick={() => setPaymentMethod('momo')}
                className={`p-4 rounded-xl border flex flex-col gap-3 cursor-pointer transition ${
                  paymentMethod === 'momo'
                    ? 'border-red-500 bg-red-600/10'
                    : 'border-stone-800 bg-stone-950 hover:border-stone-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'momo'}
                    onChange={() => setPaymentMethod('momo')}
                    className="mt-1 text-red-600 focus:ring-red-500"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-xs text-white flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-pink-400" />
                      Ví điện tử Momo (Quét mã VietQR MB Bank)
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Dùng tính năng quét mã QR trên ứng dụng Momo để thanh toán ngay tới STK MB Bank.
                    </p>
                  </div>
                </div>

                {paymentMethod === 'momo' && (
                  <div className="mt-2 p-3.5 bg-stone-900 border border-stone-800 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="p-2 bg-white rounded-xl shrink-0">
                        <img
                          src={`https://img.vietqr.io/image/MB-0036218092005-compact2.png?amount=${grandTotal}&addInfo=SPORT%20MOMO&accountName=SPORT%20STORE`}
                          alt="QR Momo MB Bank"
                          className="w-36 h-36 object-contain"
                        />
                      </div>
                      <div className="space-y-1.5 text-xs text-stone-300 flex-1">
                        <div className="text-pink-400 font-bold">Thanh toán qua ví Momo:</div>
                        <div>1. Mở ứng dụng <strong>Momo</strong> trên điện thoại.</div>
                        <div>2. Chọn <strong>Quét mã</strong> và quét mã QR bên cạnh.</div>
                        <div>3. Hoặc chuyển tiền đến STK MB Bank: <strong className="text-white font-mono">0036218092005</strong></div>
                        <div className="text-[11px] text-stone-400 pt-1">
                          Hệ thống nhận tiền tức thì 24/7 không mất phí chuyển khoản.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </label>
            </div>
          </div>

        </div>

        {/* Cột phải: Xem lại giỏ & Xác nhận */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4 sticky top-28">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-stone-800 pb-2">
              Đơn Hàng Của Bạn ({cart.length} món)
            </h3>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={item.thumbnail} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    <div className="truncate">
                      <div className="font-semibold text-stone-200 truncate">{item.name}</div>
                      <div className="text-[10px] text-stone-400">{item.variant_info} x {item.quantity}</div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-stone-100 shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-800 pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between text-stone-300">
                <span>Tạm tính:</span>
                <span className="font-mono font-bold">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Giảm giá ({appliedCoupon?.code}):</span>
                  <span className="font-mono font-bold">-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-stone-300">
                <span>Phí vận chuyển:</span>
                <span className="font-mono font-bold">
                  {shippingFee === 0 ? <span className="text-emerald-400 font-bold">Miễn phí</span> : formatPrice(shippingFee)}
                </span>
              </div>

              <div className="border-t border-stone-800 pt-2 flex items-baseline justify-between">
                <span className="text-sm font-bold text-white uppercase">Tổng Cộng:</span>
                <span className="text-xl font-black text-red-500 font-mono">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-900/40 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Xác Nhận Đặt Hàng Ngay
            </button>
            <p className="text-[10px] text-stone-400 text-center">
              Nhấn xác nhận đồng nghĩa bạn đồng ý với điều khoản bán hàng của SPORT STORE.
            </p>
          </div>
        </div>

      </form>
    </div>
  );
};
