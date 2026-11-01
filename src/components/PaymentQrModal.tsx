import React, { useState } from 'react';
import { Order } from '../types';
import { X, Copy, Check, Download, QrCode, AlertCircle, CheckCircle } from 'lucide-react';

interface Props {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  formatPrice: (p: number) => string;
}

export const PaymentQrModal: React.FC<Props> = ({ 
  order, 
  isOpen, 
  onClose, 
  formatPrice 
}) => {
  const [copiedStk, setCopiedStk] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);

  if (!isOpen || !order) return null;

  const isBankOrMomo = order.payment_method === 'bank_transfer' || order.payment_method === 'momo';
  if (!isBankOrMomo) return null;

  const bankNumber = '0036218092005';
  const bankName = 'MB Bank (Ngân hàng TMCP Quân Đội)';
  const accountHolder = 'SPORT STORE';
  const transferContent = `SPORT ${order.order_code}`;
  const qrUrl = `https://img.vietqr.io/image/MB-${bankNumber}-compact2.png?amount=${order.grand_total}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountHolder)}`;

  const handleCopyStk = () => {
    navigator.clipboard.writeText(bankNumber);
    setCopiedStk(true);
    setTimeout(() => setCopiedStk(false), 2000);
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(transferContent);
    setCopiedContent(true);
    setTimeout(() => setCopiedContent(false), 2000);
  };

  const handleDownloadQr = () => {
    const link = document.createElement('a');
    link.href = qrUrl;
    link.target = '_blank';
    link.download = `MBBank-QR-${order.order_code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative text-stone-100 my-8">
        
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-full text-xs font-bold mb-2">
            <QrCode className="w-4 h-4" />
            <span>QUÉT MÃ VIETQR QUA MB BANK & CÁC NGÂN HÀNG / MOMO</span>
          </div>
          <h2 className="text-lg font-bold text-white">Thanh Toán Chuyển Khoản Đơn Hàng #{order.order_code}</h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Mở App <strong>MB Bank</strong>, <strong>Momo</strong> hoặc bất kỳ App Ngân hàng nào để quét mã QR
          </p>
        </div>

        {/* Khung Mã QR */}
        <div className="flex flex-col items-center justify-center mb-5">
          <div className="p-3 bg-white rounded-2xl shadow-xl border-2 border-red-500/50 relative">
            <img
              src={qrUrl}
              alt="Mã QR MB Bank"
              className="w-56 h-56 object-contain rounded-lg"
            />
          </div>
          <button
            onClick={handleDownloadQr}
            className="mt-3 flex items-center gap-1.5 text-xs text-stone-400 hover:text-white cursor-pointer transition font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            Tải ảnh mã QR về máy
          </button>
        </div>

        {/* Bảng Chi Tiết Tài Khoản */}
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2.5 text-xs mb-4">
          <div className="flex items-center justify-between pb-2 border-b border-stone-800/80">
            <span className="text-stone-400">Ngân hàng thụ hưởng:</span>
            <span className="font-bold text-white text-right">{bankName}</span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-stone-800/80">
            <span className="text-stone-400">Số tài khoản:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black text-red-400">{bankNumber}</span>
              <button
                onClick={handleCopyStk}
                className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded flex items-center gap-1 transition cursor-pointer text-[11px]"
              >
                {copiedStk ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedStk ? 'Đã chép' : 'Chép'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-stone-800/80">
            <span className="text-stone-400">Chủ tài khoản:</span>
            <span className="font-bold text-white uppercase">{accountHolder}</span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-stone-800/80">
            <span className="text-stone-400">Số tiền cần chuyển:</span>
            <span className="font-mono text-base font-black text-red-500">
              {formatPrice(order.grand_total)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-stone-400">Nội dung chuyển khoản (bắt buộc):</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/30">
                {transferContent}
              </span>
              <button
                onClick={handleCopyContent}
                className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded flex items-center gap-1 transition cursor-pointer text-[11px]"
              >
                {copiedContent ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedContent ? 'Đã chép' : 'Chép'}
              </button>
            </div>
          </div>
        </div>

        {/* Hộp Thông Tin Quy Trình Xác Nhận Thủ Công Bởi Admin */}
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2 mb-5 text-xs">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Quy trình đối soát & xác nhận đơn hàng:</span>
          </div>
          <ul className="text-stone-300 space-y-1 list-disc list-inside text-[11px] leading-relaxed">
            <li>Sau khi bạn chuyển khoản thành công, vui lòng giữ biên lai giao dịch.</li>
            <li><strong>Quản trị viên (Admin)</strong> sẽ kiểm tra biến động số dư tài khoản MB Bank và bấm <strong>xác nhận đã nhận tiền bằng tay</strong> trên trang quản trị.</li>
            <li>Trạng thái đơn hàng sẽ tự động chuyển sang <strong>Đã xác nhận</strong> ngay khi Admin duyệt tiền.</li>
          </ul>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-red-900/30 flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Tôi Đã Chuyển Khoản & Đóng Cửa Sổ Này</span>
        </button>

      </div>
    </div>
  );
};
