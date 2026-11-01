import React, { useState } from 'react';
import JSZip from 'jszip';
import { PHP_CODEBASE } from '../phpCodebase';
import { Download, FileCode, Folder, Database, Check, Copy, ExternalLink, HelpCircle, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PhpSourceExportModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'export' | 'viewer' | 'guide'>('export');
  const [selectedFile, setSelectedFile] = useState<string>('database.sql');
  const [copied, setCopied] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  if (!isOpen) return null;

  const fileKeys = Object.keys(PHP_CODEBASE).sort();

  // Tải file database.sql độc lập
  const handleDownloadSql = () => {
    const sqlContent = PHP_CODEBASE['database.sql'] || '';
    const blob = new Blob([sqlContent], { type: 'application/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'database.sql');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Nén và tải trọn bộ sport-store.zip để giải nén vào xampp/htdocs/
  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zip = new JSZip();
      const rootFolder = zip.folder('sport-store');

      for (const [filePath, content] of Object.entries(PHP_CODEBASE)) {
        rootFolder?.file(filePath, content);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'sport-store.zip');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error generating zip:', err);
      alert('Có lỗi khi tạo file zip!');
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyCode = () => {
    const content = PHP_CODEBASE[selectedFile] || '';
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentContent = PHP_CODEBASE[selectedFile] || '';
  const lines = currentContent.split('\n');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-stone-100">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500">
              <FileCode className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Xuất Mã Nguồn PHP Thuần & MySQL Chuẩn XAMPP</h3>
                <span className="text-xs bg-red-600/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-mono">
                  {fileKeys.length} Files
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Mã nguồn PHP Native kết nối MySQL bằng PDO, tích hợp MB Bank 0036218092005 & SePay Webhook tự động duyệt đơn.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-stone-800 bg-stone-900 px-6 gap-2">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 transition ${
              activeTab === 'export'
                ? 'border-red-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Download className="w-4 h-4" />
            Tải Trọn Bộ (ZIP & SQL)
          </button>
          <button
            onClick={() => setActiveTab('viewer')}
            className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 transition ${
              activeTab === 'viewer'
                ? 'border-red-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <FileCode className="w-4 h-4" />
            Trình Xem Mã Nguồn Từng File
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 transition ${
              activeTab === 'guide'
                ? 'border-red-500 text-white'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Hướng Dẫn Cài Đặt XAMPP
          </button>
        </div>

        {/* Nội dung theo Tab */}
        <div className="flex-1 overflow-hidden p-6 bg-stone-900">
          
          {/* TAB 1: TẢI TRỌN BỘ */}
          {activeTab === 'export' && (
            <div className="h-full overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Thẻ 1: Download ZIP */}
                <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white">
                        <Download className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white">Tải Thư Mục sport-store (ZIP)</h4>
                        <span className="text-xs text-stone-400">Toàn bộ mã nguồn PHP thuần, CSS, JS, .htaccess</span>
                      </div>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed mb-4">
                      Gói đầy đủ chứa toàn bộ 30 tệp mã nguồn theo đúng cấu trúc XAMPP. Chỉ cần giải nén thư mục <code className="bg-stone-800 text-red-400 px-1 py-0.5 rounded">sport-store</code> vào thư mục <code className="bg-stone-800 text-red-400 px-1 py-0.5 rounded">C:/xampp/htdocs/</code> là có thể chạy ngay.
                    </p>
                    <ul className="text-xs text-stone-400 space-y-1.5 mb-6">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Đầy đủ trang Khách Hàng (Trang chủ, Chi tiết, Giỏ hàng, Đặt hàng)</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Đầy đủ trang Quản Trị Admin (Dashboard, Sản phẩm, Đơn hàng, Voucher)</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Đã đóng gói sẵn file database.sql bên trong</li>
                    </ul>
                  </div>

                  <button
                    onClick={handleDownloadZip}
                    disabled={isZipping}
                    className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-900/30 transition cursor-pointer"
                  >
                    {isZipping ? (
                      <span>Đang nén dữ liệu...</span>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Tải Về sport-store.zip (Sẵn Sàng Cho XAMPP)
                      </>
                    )}
                  </button>
                </div>

                {/* Thẻ 2: Download database.sql */}
                <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-600 flex items-center justify-center text-white">
                        <Database className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white">Tải Cơ Sở Dữ Liệu database.sql</h4>
                        <span className="text-xs text-stone-400">18 bảng quan hệ InnoDB, utf8mb4 & dữ liệu mẫu</span>
                      </div>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed mb-4">
                      File SQL hoàn chỉnh tạo cấu trúc cơ sở dữ liệu <code className="bg-stone-800 text-amber-400 px-1 py-0.5 rounded">sport_store</code> gồm 18 bảng, khóa ngoại chuẩn, và hơn 20 sản phẩm thể thao thực tế kèm tài khoản mẫu.
                    </p>
                    <div className="bg-stone-900 p-3 rounded-lg border border-stone-800 text-xs font-mono text-stone-300 space-y-1 mb-6">
                      <div>• Admin: <span className="text-red-400 font-bold">admin@sportstore.vn</span> / <span className="text-red-400 font-bold">admin123</span></div>
                      <div>• Khách: <span className="text-amber-400 font-bold">khachhang@sportstore.vn</span> / <span className="text-amber-400 font-bold">123456</span></div>
                      <div>• Voucher: <span className="text-emerald-400">SPORT10</span>, <span className="text-emerald-400">FREESHIP</span>, <span className="text-emerald-400">VIPSPORT</span></div>
                    </div>
                  </div>

                  <button
                    onClick={handleDownloadSql}
                    className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30 transition cursor-pointer"
                  >
                    <Database className="w-5 h-5" />
                    Tải Riêng File database.sql
                  </button>
                </div>

              </div>

              {/* Thông tin cấu hình nhanh */}
              <div className="p-4 rounded-xl bg-stone-950 border border-stone-800">
                <h5 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-red-500" />
                  Đường Dẫn Truy Cập Sau Khi Chạy Trên XAMPP:
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-2.5 bg-stone-900 rounded border border-stone-800">
                    <span className="text-stone-400">Trang mua sắm khách hàng:</span>
                    <div className="text-emerald-400 font-bold mt-0.5">http://localhost/sport-store/</div>
                  </div>
                  <div className="p-2.5 bg-stone-900 rounded border border-stone-800">
                    <span className="text-stone-400">Trang quản trị (Admin):</span>
                    <div className="text-red-400 font-bold mt-0.5">http://localhost/sport-store/admin/</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TRÌNH XEM MÃ NGUỒN TỪNG FILE */}
          {activeTab === 'viewer' && (
            <div className="h-full flex gap-4 overflow-hidden">
              {/* Cột trái: Danh sách file */}
              <div className="w-72 bg-stone-950 border border-stone-800 rounded-xl overflow-y-auto p-2">
                <div className="text-xs font-bold text-stone-400 px-3 py-2 uppercase tracking-wider border-b border-stone-800">
                  Cây Thư Mục (30 files)
                </div>
                <div className="space-y-0.5 mt-2">
                  {fileKeys.map((key) => {
                    const isSelected = selectedFile === key;
                    const isSql = key.endsWith('.sql');
                    const isAdmin = key.startsWith('admin/');
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedFile(key)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 transition ${
                          isSelected
                            ? 'bg-red-600 text-white font-bold'
                            : 'text-stone-300 hover:bg-stone-800'
                        }`}
                      >
                        {isSql ? (
                          <Database className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : isAdmin ? (
                          <Folder className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        ) : (
                          <FileCode className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        )}
                        <span className="truncate">{key}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cột phải: Xem nội dung code */}
              <div className="flex-1 bg-stone-950 border border-stone-800 rounded-xl flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-800 bg-stone-900">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-mono font-bold text-stone-200">{selectedFile}</span>
                    <span className="text-xs text-stone-500 font-mono">({lines.length} dòng)</span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-3 py-1 bg-stone-800 hover:bg-stone-700 text-xs font-semibold rounded text-white transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Đã chép!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép mã</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-4 text-xs font-mono text-stone-300 bg-stone-950">
                  <table className="w-full border-collapse">
                    <tbody>
                      {lines.map((line, idx) => (
                        <tr key={idx} className="hover:bg-stone-900/50">
                          <td className="w-12 text-right pr-4 text-stone-600 select-none font-mono">
                            {idx + 1}
                          </td>
                          <td className="whitespace-pre overflow-x-auto text-stone-200">
                            {line || ' '}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HƯỚNG DẪN CÀI ĐẶT XAMPP */}
          {activeTab === 'guide' && (
            <div className="h-full overflow-y-auto space-y-6 max-w-3xl mx-auto">
              <div className="text-center mb-6">
                <h4 className="text-lg font-bold text-white">Quy Trình Triển Khai Website Lên XAMPP Trong 5 Bước</h4>
                <p className="text-xs text-stone-400 mt-1">Đảm bảo máy tính của bạn đã cài đặt phần mềm XAMPP</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">1</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Khởi Động Apache & MySQL Trên XAMPP Control Panel</h5>
                    <p className="text-xs text-stone-300">
                      Mở ứng dụng <strong>XAMPP Control Panel</strong> trên máy tính và bấm nút <strong>Start</strong> ở cả hai module: <strong>Apache</strong> và <strong>MySQL</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">2</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Đặt Thư Mục Dự Án Vào htdocs</h5>
                    <p className="text-xs text-stone-300 mb-2">
                      Nhấn nút tải <strong>sport-store.zip</strong> (ở Tab 1) và giải nén thư mục <code className="text-red-400 bg-stone-900 px-1 py-0.5 rounded">sport-store</code> vào đường dẫn sau:
                    </p>
                    <div className="bg-stone-900 p-2.5 rounded font-mono text-xs text-emerald-400 border border-stone-800">
                      C:\xampp\htdocs\sport-store\
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">3</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Tạo Database Và Import database.sql Trên phpMyAdmin</h5>
                    <p className="text-xs text-stone-300 mb-2">
                      Mở trình duyệt truy cập <code className="text-amber-400 bg-stone-900 px-1 py-0.5 rounded">http://localhost/phpmyadmin</code>:
                    </p>
                    <ol className="text-xs text-stone-300 list-decimal list-inside space-y-1">
                      <li>Bấm <strong>Mới (New)</strong> ở thanh bên trái để tạo cơ sở dữ liệu.</li>
                      <li>Đặt tên cơ sở dữ liệu là <code className="text-red-400 font-bold">sport_store</code> và chọn bảng mã <code className="text-red-400">utf8mb4_unicode_ci</code> rồi nhấn <strong>Tạo</strong>.</li>
                      <li>Chọn tab <strong>Nhập (Import)</strong>, chọn file <code className="text-amber-400 font-bold">database.sql</code> trong thư mục dự án và bấm <strong>Nhập (Go)</strong>.</li>
                    </ol>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">4</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Kiểm Tra Cấu Hình Database Trong config/database.php</h5>
                    <p className="text-xs text-stone-300 mb-1">
                      Mặc định file <code className="text-red-400 font-mono">config/database.php</code> đã được cấu hình sẵn theo thiết lập mặc định của XAMPP:
                    </p>
                    <div className="bg-stone-900 p-2.5 rounded font-mono text-xs text-stone-300 border border-stone-800 space-y-0.5">
                      <div>define('DB_HOST', 'localhost');</div>
                      <div>define('DB_USER', 'root');</div>
                      <div>define('DB_PASS', ''); // Mặc định XAMPP không có mật khẩu</div>
                      <div>define('DB_NAME', 'sport_store');</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">5</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Truy Cập Và Sử Dụng Website</h5>
                    <p className="text-xs text-stone-300 mb-2">Mở trình duyệt bất kỳ (Chrome, Edge, Firefox):</p>
                    <div className="space-y-1 text-xs font-mono">
                      <div className="p-2 bg-stone-900 rounded border border-stone-800 text-emerald-400 font-bold">
                        Khách hàng: http://localhost/sport-store/
                      </div>
                      <div className="p-2 bg-stone-900 rounded border border-stone-800 text-red-400 font-bold">
                        Quản trị Admin: http://localhost/sport-store/admin/
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">6</div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-1">Cấu Hình SePay Tự Động Xác Nhận Thanh Toán (MB Bank 0036218092005)</h5>
                    <p className="text-xs text-stone-300 mb-2">
                      Để hệ thống tự động xác nhận khi khách quét QR chuyển khoản:
                    </p>
                    <ol className="text-xs text-stone-300 list-decimal list-inside space-y-1 mb-2">
                      <li>Đăng nhập <strong>my.sepay.vn</strong> và liên kết tài khoản <strong>MB Bank - 0036218092005</strong>.</li>
                      <li>Tạo Webhook tại mục <strong>Tích hợp Webhook</strong>: điền URL là <code className="text-emerald-400 bg-stone-900 px-1 py-0.5 rounded">https://tên-miền-của-bạn/api/sepay-webhook.php</code> (hoặc chạy lệnh <code className="text-amber-400 bg-stone-900 px-1 py-0.5 rounded">ngrok http 80</code> để có URL public khi test trên máy tính cá nhân).</li>
                      <li>Copy <strong>API Key</strong> và <strong>Webhook Token</strong> từ SePay dán vào file <code className="text-red-400 font-mono bg-stone-900 px-1 py-0.5 rounded">sport-store/config/sepay.php</code>.</li>
                      <li>Khi khách chuyển khoản đúng cú pháp <code className="text-amber-400 bg-stone-900 px-1 py-0.5 rounded font-mono">SPORT &lt;MÃ_ĐƠN&gt;</code>, SePay sẽ tự động gọi webhook duyệt đơn tức thì mà không cần duyệt thủ công!</li>
                    </ol>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Footer Modal */}
        <div className="px-6 py-3 border-t border-stone-800 bg-stone-950 flex items-center justify-between text-xs text-stone-400">
          <div>Tương thích hoàn toàn với PHP 7.4 / 8.0 / 8.1 / 8.2 trên XAMPP Windows & Mac OS</div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white rounded-lg font-medium transition cursor-pointer"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
};
