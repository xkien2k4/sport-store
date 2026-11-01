import React, { useState } from 'react';
import { Product, Category, Order, User, Coupon, Review } from '../types';
import { 
  Gauge, Package, ShoppingBag, Grid, Users, Ticket, Star, BarChart,
  Plus, Trash2, Edit2, CheckCircle2, XCircle, Search, AlertTriangle, ArrowUpRight
} from 'lucide-react';

interface Props {
  products: Product[];
  categories: Category[];
  orders: Order[];
  users: User[];
  coupons: Coupon[];
  reviews: Review[];
  onAddProduct: (product: Partial<Product>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
  onUpdateOrderStatus: (orderId: number, status: Order['order_status']) => void;
  onToggleUserStatus: (userId: number) => void;
  onAddCategory: (cat: Partial<Category>) => void;
  onUpdateCategory?: (cat: Category) => void;
  onDeleteCategory: (id: number) => void;
  onAddCoupon: (coupon: Partial<Coupon>) => void;
  onUpdateCoupon?: (coupon: Coupon) => void;
  onDeleteCoupon: (id: number) => void;
  onModerateReview: (reviewId: number, status: 'approved' | 'hidden') => void;
  onDeleteReview?: (reviewId: number) => void;
  formatPrice: (p: number) => string;
}

export const AdminView: React.FC<Props> = ({
  products,
  categories,
  orders,
  users,
  coupons,
  reviews,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onToggleUserStatus,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddCoupon,
  onUpdateCoupon,
  onDeleteCoupon,
  onModerateReview,
  onDeleteReview,
  formatPrice,
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'categories' | 'customers' | 'coupons' | 'reviews' | 'reports'>('dashboard');

  // Quản lý Modal thêm/sửa sản phẩm
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category_id: categories[0]?.id || 1,
    sku: '',
    price: 450000,
    sale_price: 380000,
    stock_quantity: 50,
    thumbnail: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800&auto=format&fit=crop&q=80',
    short_description: '',
    description: '',
  });

  // Quản lý Modal thêm/sửa danh mục
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    display_order: 1,
  });

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      display_order: categories.length + 1,
    });
    setShowCategoryModal(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      display_order: cat.display_order,
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;
    const slug = categoryForm.slug.trim() || categoryForm.name.toLowerCase().replace(/\s+/g, '-');
    if (editingCategory) {
      if (onUpdateCategory) {
        onUpdateCategory({
          ...editingCategory,
          name: categoryForm.name.trim(),
          slug,
          description: categoryForm.description.trim(),
          display_order: Number(categoryForm.display_order),
        });
      }
    } else {
      onAddCategory({
        name: categoryForm.name.trim(),
        slug,
        description: categoryForm.description.trim(),
        display_order: Number(categoryForm.display_order),
      });
    }
    setShowCategoryModal(false);
  };

  // Quản lý Modal thêm/sửa mã giảm giá
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: 10,
    min_order_amount: 300000,
    max_discount_amount: 100000,
    usage_limit: 100,
    status: 1,
  });

  const handleOpenAddCoupon = () => {
    setEditingCoupon(null);
    setCouponForm({
      code: 'SPORT' + Math.floor(10 + Math.random() * 90),
      discount_type: 'percentage',
      discount_value: 10,
      min_order_amount: 300000,
      max_discount_amount: 100000,
      usage_limit: 100,
      status: 1,
    });
    setShowCouponModal(true);
  };

  const handleOpenEditCoupon = (cp: Coupon) => {
    setEditingCoupon(cp);
    setCouponForm({
      code: cp.code,
      discount_type: cp.discount_type,
      discount_value: cp.discount_value,
      min_order_amount: cp.min_order_amount,
      max_discount_amount: cp.max_discount_amount || 0,
      usage_limit: cp.usage_limit,
      status: cp.status,
    });
    setShowCouponModal(true);
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    if (editingCoupon) {
      if (onUpdateCoupon) {
        onUpdateCoupon({
          ...editingCoupon,
          code: couponForm.code.trim().toUpperCase(),
          discount_type: couponForm.discount_type,
          discount_value: Number(couponForm.discount_value),
          min_order_amount: Number(couponForm.min_order_amount),
          max_discount_amount: couponForm.max_discount_amount ? Number(couponForm.max_discount_amount) : undefined,
          usage_limit: Number(couponForm.usage_limit),
          status: Number(couponForm.status),
        });
      }
    } else {
      onAddCoupon({
        code: couponForm.code.trim().toUpperCase(),
        discount_type: couponForm.discount_type,
        discount_value: Number(couponForm.discount_value),
        min_order_amount: Number(couponForm.min_order_amount),
        max_discount_amount: couponForm.max_discount_amount ? Number(couponForm.max_discount_amount) : undefined,
        usage_limit: Number(couponForm.usage_limit),
        status: Number(couponForm.status),
      });
    }
    setShowCouponModal(false);
  };

  // KPI tính toán
  const totalRevenue = orders
    .filter((o) => o.order_status !== 'cancelled')
    .reduce((acc, o) => acc + o.grand_total, 0);
  const pendingOrdersCount = orders.filter((o) => o.order_status === 'pending').length;
  const pendingBankTransferCount = orders.filter(
    (o) => (o.payment_method === 'bank_transfer' || o.payment_method === 'momo') && o.order_status === 'pending'
  ).length;
  const lowStockCount = products.filter((p) => p.stock_quantity <= 10).length;

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category_id: categories[0]?.id || 1,
      sku: 'SP-' + Math.floor(1000 + Math.random() * 9000),
      price: 450000,
      sale_price: 380000,
      stock_quantity: 50,
      thumbnail: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800&auto=format&fit=crop&q=80',
      short_description: 'Chất liệu thun thể thao thoáng khí cao cấp.',
      description: 'Độ co giãn 4 chiều tối ưu cho các bài tập cường độ cao.',
    });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      category_id: p.category_id,
      sku: p.sku,
      price: p.price,
      sale_price: p.sale_price || 0,
      stock_quantity: p.stock_quantity,
      thumbnail: p.thumbnail,
      short_description: p.short_description,
      description: p.description,
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        ...productForm,
        sale_price: productForm.sale_price ? Number(productForm.sale_price) : null,
        category_name: categories.find((c) => c.id === Number(productForm.category_id))?.name,
      });
    } else {
      onAddProduct({
        ...productForm,
        sale_price: productForm.sale_price ? Number(productForm.sale_price) : null,
        slug: productForm.name.toLowerCase().replace(/\s+/g, '-'),
        is_featured: true,
        is_new: true,
        sales_count: 0,
        status: 'active',
        category_name: categories.find((c) => c.id === Number(productForm.category_id))?.name,
      });
    }
    setShowProductModal(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 pb-12">
      {/* Sidebar Admin */}
      <div className="lg:col-span-1 space-y-2 bg-stone-900 border border-stone-800 p-3 rounded-2xl h-fit">
        <div className="text-[11px] font-bold text-stone-400 px-3 py-2 uppercase tracking-wider">
          Trang Quản Trị Hệ Thống
        </div>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Tổng Quan (Dashboard)
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
            activeTab === 'orders' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          <span>Đơn Hàng</span>
          {pendingOrdersCount > 0 && (
            <span className="bg-amber-400 text-black px-1.5 py-0.2 rounded-full text-[10px] font-bold">
              {pendingOrdersCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'products' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Quản Lý Sản Phẩm
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'categories' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Quản Lý Danh Mục
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'customers' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Quản Lý Khách Hàng
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'coupons' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Mã Giảm Giá
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
            activeTab === 'reviews' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          <span>Đánh Giá Sản Phẩm</span>
          <span className="bg-stone-800 text-stone-300 px-1.5 py-0.2 rounded-full text-[10px] font-mono">
            {reviews.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
            activeTab === 'reports' ? 'bg-red-600 text-white font-bold' : 'text-stone-300 hover:bg-stone-800'
          }`}
        >
          Báo Cáo Doanh Số
        </button>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Cảnh báo đơn chuyển khoản chờ duyệt */}
            {pendingBankTransferCount > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-amber-950/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                      Có {pendingBankTransferCount} đơn chuyển khoản MB Bank đang chờ Admin kiểm tra số dư & xác nhận!
                    </h4>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      Khách hàng đã quét mã VietQR tới STK MB Bank 0036218092005. Quản trị viên vui lòng đối soát và bấm "Xác Nhận Đã Nhận Tiền".
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow cursor-pointer transition shrink-0 flex items-center gap-1"
                >
                  <span>Duyệt Đơn Chuyển Khoản Ngay</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* 4 Thẻ KPI */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
                <span className="text-[11px] font-bold text-stone-400 uppercase">Tổng Doanh Thu</span>
                <div className="text-xl font-bold text-red-500 font-mono mt-1">
                  {formatPrice(totalRevenue)}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
                <span className="text-[11px] font-bold text-stone-400 uppercase">Tổng Đơn Hàng</span>
                <div className="text-xl font-bold text-white font-mono mt-1">
                  {orders.length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
                <span className="text-[11px] font-bold text-stone-400 uppercase">Chờ Xác Nhận</span>
                <div className="text-xl font-bold text-amber-400 font-mono mt-1 flex items-center gap-2">
                  <span>{pendingOrdersCount}</span>
                  {pendingBankTransferCount > 0 && (
                    <span className="text-[10px] text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded font-normal">
                      ({pendingBankTransferCount} CK)
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800">
                <span className="text-[11px] font-bold text-stone-400 uppercase">Sản Phẩm Trong Kho</span>
                <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
                  {products.length}
                </div>
              </div>
            </div>

            {/* Đơn hàng mới nhất & Cảnh báo tồn kho */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Đơn Hàng Gần Đây
                  </h3>
                  <button onClick={() => setActiveTab('orders')} className="text-xs text-red-400 hover:underline">
                    Xem tất cả
                  </button>
                </div>
                <div className="space-y-2">
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.id} className="p-3 rounded-xl bg-stone-950 border border-stone-800/80 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-mono font-bold text-red-400">#{o.order_code}</div>
                        <div className="text-[11px] text-stone-400">{o.customer_name} ({o.customer_phone})</div>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div>
                          <div className="font-mono font-bold text-stone-200">{formatPrice(o.grand_total)}</div>
                          <span className="text-[10px] text-amber-400 uppercase font-semibold">{o.order_status}</span>
                        </div>
                        {(o.payment_method === 'bank_transfer' || o.payment_method === 'momo') && o.order_status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrderStatus(o.id, 'confirmed');
                              alert(`Đã duyệt đơn #${o.order_code}: Xác nhận đã nhận tiền chuyển khoản thành công!`);
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer transition"
                            title="Xác nhận đã nhận tiền CK bằng tay"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Duyệt CK</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cảnh báo tồn kho */}
              <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-stone-800 pb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Cảnh Báo Tồn Kho ({lowStockCount})
                </h3>
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {products
                    .filter((p) => p.stock_quantity <= 15)
                    .map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-stone-950 border border-stone-800">
                        <div className="truncate pr-2">
                          <div className="font-semibold text-stone-200 truncate">{p.name}</div>
                          <div className="text-[10px] text-stone-400 font-mono">SKU: {p.sku}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/30 shrink-0 font-mono">
                          Còn {p.stock_quantity}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {activeTab === 'orders' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Quản Lý Tất Cả Đơn Hàng ({orders.length})
                </h2>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Quản trị viên duyệt đơn và bấm <strong className="text-emerald-400">"Xác Nhận Đã Nhận Tiền"</strong> bằng tay cho các đơn chuyển khoản ngân hàng.
                </p>
              </div>
              {pendingBankTransferCount > 0 && (
                <div className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-300 font-bold text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>{pendingBankTransferCount} đơn chờ duyệt CK</span>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 uppercase">
                    <th className="py-2.5 px-3">Mã Đơn</th>
                    <th className="py-2.5 px-3">Khách Hàng</th>
                    <th className="py-2.5 px-3">Tổng Tiền</th>
                    <th className="py-2.5 px-3">Thanh Toán</th>
                    <th className="py-2.5 px-3 text-center">Lệnh Duyệt Tiền CK</th>
                    <th className="py-2.5 px-3">Trạng Thái</th>
                    <th className="py-2.5 px-3">Cập Nhật Trạng Thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {orders.map((o) => {
                    const isTransfer = o.payment_method === 'bank_transfer' || o.payment_method === 'momo';
                    const isPending = o.order_status === 'pending';
                    const isPaidOrConfirmed = o.order_status !== 'pending' && o.order_status !== 'cancelled';

                    return (
                      <tr key={o.id} className={`hover:bg-stone-950/40 ${isTransfer && isPending ? 'bg-amber-500/5' : ''}`}>
                        <td className="py-3 px-3 font-mono font-bold text-red-400">#{o.order_code}</td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-white">{o.customer_name}</div>
                          <div className="text-[10px] text-stone-400">{o.customer_phone}</div>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-stone-200">{formatPrice(o.grand_total)}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isTransfer ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-stone-800 text-stone-300'
                          }`}>
                            {o.payment_method === 'bank_transfer' ? 'MB Bank CK' : o.payment_method === 'momo' ? 'Momo (MB)' : 'COD Tiền Mặt'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {isTransfer ? (
                            isPending ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateOrderStatus(o.id, 'confirmed');
                                  alert(`Đã xác nhận nhận tiền chuyển khoản thành công cho đơn hàng #${o.order_code}!`);
                                }}
                                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-emerald-950/40 mx-auto whitespace-nowrap"
                                title="Bấm để xác nhận đối soát tiền đã vào MB Bank"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Xác Nhận Đã Nhận Tiền</span>
                              </button>
                            ) : isPaidOrConfirmed ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Đã duyệt nhận tiền CK</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-stone-500">Đơn đã hủy</span>
                            )
                          ) : (
                            <span className="text-[11px] text-stone-400">Thu COD khi giao</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            o.order_status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-400' :
                            o.order_status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                            o.order_status === 'shipping' ? 'bg-blue-500/20 text-blue-400' :
                            o.order_status === 'delivered' ? 'bg-purple-500/20 text-purple-400' :
                            'bg-stone-800 text-stone-300'
                          }`}>
                            {o.order_status === 'pending' ? 'Chờ xác nhận' :
                             o.order_status === 'confirmed' ? 'Đã xác nhận' :
                             o.order_status === 'processing' ? 'Đang chuẩn bị' :
                             o.order_status === 'shipping' ? 'Đang giao hàng' :
                             o.order_status === 'delivered' ? 'Đã giao hàng' : 'Đã hủy'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={o.order_status}
                            onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as any)}
                            className="bg-stone-950 border border-stone-700 text-xs text-stone-200 rounded-lg px-2 py-1 focus:outline-none"
                          >
                            <option value="pending">Chờ xác nhận</option>
                            <option value="confirmed">Đã xác nhận (đã nhận tiền)</option>
                            <option value="processing">Đang chuẩn bị</option>
                            <option value="shipping">Đang giao hàng</option>
                            <option value="delivered">Đã giao hàng</option>
                            <option value="cancelled">Đã hủy</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Quản Lý Sản Phẩm Trong Kho ({products.length})
              </h2>
              <button
                onClick={handleOpenAddProduct}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Thêm Sản Phẩm Mới
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 uppercase">
                    <th className="py-2.5 px-3">Ảnh</th>
                    <th className="py-2.5 px-3">Tên & SKU</th>
                    <th className="py-2.5 px-3">Danh Mục</th>
                    <th className="py-2.5 px-3">Giá Bán</th>
                    <th className="py-2.5 px-3">Kho</th>
                    <th className="py-2.5 px-3">Đã Bán</th>
                    <th className="py-2.5 px-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-950/40">
                      <td className="py-2 px-3">
                        <img src={p.thumbnail} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-stone-950" />
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-semibold text-white max-w-xs truncate">{p.name}</div>
                        <div className="text-[10px] text-stone-400 font-mono">SKU: {p.sku}</div>
                      </td>
                      <td className="py-2 px-3 text-stone-300">{p.category_name}</td>
                      <td className="py-2 px-3 font-mono font-bold text-red-400">{formatPrice(p.sale_price || p.price)}</td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${p.stock_quantity <= 10 ? 'bg-red-600/20 text-red-400' : 'bg-emerald-600/20 text-emerald-400'}`}>
                          {p.stock_quantity}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-stone-400 font-mono">{p.sales_count}</td>
                      <td className="py-2 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditProduct(p)}
                            className="p-1.5 text-stone-400 hover:text-white rounded hover:bg-stone-800 cursor-pointer"
                            title="Sửa"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Bạn có chắc muốn xóa "${p.name}"?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-red-500 rounded hover:bg-stone-800 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Quản Lý Danh Mục Sản Phẩm ({categories.length})
                </h2>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Danh mục phân loại sản phẩm thể thao và hiển thị trực tiếp trên thanh điều hướng website.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddCategory}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Thêm Danh Mục Mới
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 uppercase">
                    <th className="py-2.5 px-3">Mã ID</th>
                    <th className="py-2.5 px-3">Tên Danh Mục</th>
                    <th className="py-2.5 px-3">Đường Dẫn (Slug)</th>
                    <th className="py-2.5 px-3">Mô Tả Danh Mục</th>
                    <th className="py-2.5 px-3 text-center">Thứ Tự</th>
                    <th className="py-2.5 px-3 text-center">Số Lượng SP</th>
                    <th className="py-2.5 px-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {categories.map((c, index) => {
                    const prodCount = products.filter((p) => p.category_id === c.id).length;
                    return (
                      <tr key={c.id} className="hover:bg-stone-950/40">
                        <td className="py-3 px-3 font-mono text-stone-400">#{c.id}</td>
                        <td className="py-3 px-3 font-bold text-white">{c.name}</td>
                        <td className="py-3 px-3 font-mono text-stone-400">{c.slug}</td>
                        <td className="py-3 px-3 text-stone-300 max-w-xs truncate">{c.description || 'Chưa có mô tả'}</td>
                        <td className="py-3 px-3 text-center font-mono text-stone-300">{c.display_order ?? index + 1}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-stone-800 text-stone-300">
                            {prodCount} SP
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCategory(c)}
                              className="p-1.5 text-stone-400 hover:text-white rounded hover:bg-stone-800 cursor-pointer transition"
                              title="Chỉnh sửa danh mục"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Bạn có chắc chắn muốn xóa danh mục "${c.name}"?`)) {
                                  onDeleteCategory(c.id);
                                }
                              }}
                              className="p-1.5 text-stone-400 hover:text-red-400 rounded hover:bg-stone-800 cursor-pointer transition"
                              title="Xóa danh mục"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Quản Lý Khách Hàng ({users.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 uppercase">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Họ Tên</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Điện Thoại</th>
                    <th className="py-2.5 px-3">Vai Trò</th>
                    <th className="py-2.5 px-3">Trạng Thái</th>
                    <th className="py-2.5 px-3 text-right">Hành Động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-950/40">
                      <td className="py-3 px-3 font-mono text-stone-400">#{u.id}</td>
                      <td className="py-3 px-3 font-bold text-white">{u.fullname}</td>
                      <td className="py-3 px-3 text-stone-300">{u.email}</td>
                      <td className="py-3 px-3 text-stone-300 font-mono">{u.phone}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-amber-400 text-black' : 'bg-stone-800 text-stone-300'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                          {u.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => onToggleUserStatus(u.id)}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition ${
                              u.status === 'active'
                                ? 'bg-red-950/60 hover:bg-red-900 text-red-400 border border-red-500/30'
                                : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {u.status === 'active' ? 'Khóa' : 'Mở khóa'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: COUPONS */}
        {activeTab === 'coupons' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Quản Lý Mã Giảm Giá / Khuyến Mãi ({coupons.length})
                </h2>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Tạo và quản lý các voucher ưu đãi giảm theo phần trăm hoặc số tiền cố định cho khách hàng.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddCoupon}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Thêm Mã Giảm Giá Mới
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 uppercase">
                    <th className="py-2.5 px-3">Mã Code</th>
                    <th className="py-2.5 px-3">Loại Giảm</th>
                    <th className="py-2.5 px-3">Mức Giảm</th>
                    <th className="py-2.5 px-3">Đơn Tối Thiểu</th>
                    <th className="py-2.5 px-3">Giảm Tối Đa</th>
                    <th className="py-2.5 px-3 text-center">Đã Dùng / Giới Hạn</th>
                    <th className="py-2.5 px-3 text-center">Trạng Thái</th>
                    <th className="py-2.5 px-3 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {coupons.map((cp) => (
                    <tr key={cp.id} className="hover:bg-stone-950/40">
                      <td className="py-3 px-3 font-mono font-bold text-red-400 text-sm">
                        {cp.code}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-stone-800 text-stone-300">
                          {cp.discount_type === 'percentage' ? 'Phần trăm (%)' : 'Tiền mặt (VNĐ)'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-white font-mono">
                        {cp.discount_type === 'percentage' ? `${cp.discount_value}%` : formatPrice(cp.discount_value)}
                      </td>
                      <td className="py-3 px-3 text-stone-300 font-mono">
                        {formatPrice(cp.min_order_amount)}
                      </td>
                      <td className="py-3 px-3 text-stone-400 font-mono">
                        {cp.max_discount_amount ? formatPrice(cp.max_discount_amount) : 'Không giới hạn'}
                      </td>
                      <td className="py-3 px-3 text-center font-mono">
                        <span className="text-white font-bold">{cp.used_count}</span>
                        <span className="text-stone-500"> / {cp.usage_limit}</span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          cp.status === 1 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                        }`}>
                          {cp.status === 1 ? 'Kích hoạt' : 'Tạm khóa'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditCoupon(cp)}
                            className="p-1.5 text-stone-400 hover:text-white rounded hover:bg-stone-800 cursor-pointer transition"
                            title="Sửa mã giảm giá"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Bạn có chắc muốn xóa mã giảm giá "${cp.code}"?`)) {
                                onDeleteCoupon(cp.id);
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-red-400 rounded hover:bg-stone-800 cursor-pointer transition"
                            title="Xóa mã giảm giá"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  Quản Lý Đánh Giá & Nhận Xét Sản Phẩm ({reviews.length})
                </h2>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Đánh giá được kích hoạt khi khách hàng nhận hàng thành công, hiển thị trực tiếp trên trang chi tiết sản phẩm.
                </p>
              </div>
            </div>

            {/* Thống kê đánh giá */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                <span className="text-[11px] text-stone-400">Tổng đánh giá</span>
                <div className="text-xl font-bold font-mono text-white">{reviews.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                <span className="text-[11px] text-stone-400">Điểm trung bình</span>
                <div className="text-xl font-bold font-mono text-amber-400 flex items-center gap-1">
                  <span>{(reviews.reduce((acc, r) => acc + r.rating, 0) / (reviews.length || 1)).toFixed(1)}</span>
                  <span className="text-sm">★</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                <span className="text-[11px] text-stone-400">Đánh giá 5 sao</span>
                <div className="text-xl font-bold font-mono text-emerald-400">
                  {reviews.filter((r) => r.rating === 5).length}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
                <span className="text-[11px] text-stone-400">Đã kích hoạt hiển thị</span>
                <div className="text-xl font-bold font-mono text-blue-400">
                  {reviews.filter((r) => r.status === 'approved').length}
                </div>
              </div>
            </div>

            {/* Danh sách các bài đánh giá */}
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="p-8 text-center bg-stone-950 border border-stone-800 rounded-xl space-y-2">
                  <p className="text-xs text-stone-400">Chưa có đánh giá nào trong hệ thống.</p>
                </div>
              ) : (
                reviews.map((r) => {
                  const prod = products.find((p) => p.id === r.product_id);
                  return (
                    <div
                      key={r.id}
                      className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-3 hover:border-stone-700 transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-800/80 pb-2.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center font-bold text-xs uppercase">
                            {r.fullname.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{r.fullname}</span>
                              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                                ✓ Đã mua & nhận hàng thành công
                              </span>
                            </div>
                            <span className="text-[10px] text-stone-400">{r.created_at}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.status === 'approved'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-stone-800 text-stone-400 border border-stone-700'
                            }`}
                          >
                            {r.status === 'approved' ? '✓ Đang hiển thị' : 'Đã ẩn'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onModerateReview(
                                r.id,
                                r.status === 'approved' ? 'hidden' : 'approved'
                              )
                            }
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-stone-900 border border-stone-700 hover:border-stone-500 text-stone-300 transition cursor-pointer"
                          >
                            {r.status === 'approved' ? 'Ẩn' : 'Hiện'}
                          </button>
                          {onDeleteReview && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('Bạn có chắc muốn xóa đánh giá này khỏi hệ thống?')) {
                                  onDeleteReview(r.id);
                                }
                              }}
                              className="p-1 text-stone-400 hover:text-red-400 rounded hover:bg-stone-800 cursor-pointer transition"
                              title="Xóa đánh giá"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Sản phẩm & Số sao */}
                      <div className="flex items-center gap-3">
                        {prod?.thumbnail && (
                          <img
                            src={prod.thumbnail}
                            alt={prod.name}
                            className="w-12 h-12 object-cover rounded-lg border border-stone-800 shrink-0"
                          />
                        )}
                        <div>
                          <div className="text-xs font-semibold text-stone-200">
                            {prod ? prod.name : r.product_name || `Sản phẩm #${r.product_id}`}
                          </div>
                          <div className="flex items-center gap-1 text-amber-400 text-xs font-bold pt-0.5">
                            {'★'.repeat(r.rating)}
                            {'☆'.repeat(5 - r.rating)}
                            <span className="text-[11px] text-stone-400 font-normal ml-1">
                              ({r.rating}/5 sao)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Lời nhận xét */}
                      <div className="p-3 rounded-lg bg-stone-900/60 border border-stone-800 text-xs text-stone-300 leading-relaxed">
                        "{r.comment}"
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB: REPORTS */}
        {activeTab === 'reports' && (
          <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-6">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Báo Cáo Hoạt Động & Doanh Thu
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-3">
                <h3 className="text-xs font-bold text-stone-300 uppercase">Top 5 Bán Chạy Nhất</h3>
                <div className="space-y-2">
                  {products
                    .sort((a, b) => b.sales_count - a.sales_count)
                    .slice(0, 5)
                    .map((p, i) => (
                      <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-stone-900">
                        <span className="text-stone-300 truncate max-w-[200px]">#{i+1} {p.name}</span>
                        <span className="font-mono font-bold text-red-400">{p.sales_count} cái</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-3">
                <h3 className="text-xs font-bold text-stone-300 uppercase">Hiệu Suất Giao Hàng</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-stone-400">
                    <span>Đơn giao thành công:</span>
                    <span className="text-emerald-400 font-bold font-mono">
                      {orders.filter((o) => o.order_status === 'delivered').length} đơn
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>Đơn đang giao:</span>
                    <span className="text-purple-400 font-bold font-mono">
                      {orders.filter((o) => o.order_status === 'shipping').length} đơn
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>Đơn đã hủy:</span>
                    <span className="text-red-400 font-bold font-mono">
                      {orders.filter((o) => o.order_status === 'cancelled').length} đơn
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Modal Thêm / Sửa Sản Phẩm */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-xl p-6 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white mb-4 border-b border-stone-800 pb-2">
              {editingProduct ? 'Chỉnh Sửa Sản Phẩm' : 'Thêm Mới Sản Phẩm Thể Thao'}
            </h3>
            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-300 block mb-1">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Danh mục *</label>
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: parseInt(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Mã SKU *</label>
                  <input
                    type="text"
                    required
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Giá bán *</label>
                  <input
                    type="number"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Giá khuyến mãi</label>
                  <input
                    type="number"
                    value={productForm.sale_price}
                    onChange={(e) => setProductForm({ ...productForm, sale_price: parseFloat(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Số lượng tồn kho *</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm({ ...productForm, stock_quantity: parseInt(e.target.value) })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Ảnh đại diện (URL) *</label>
                <input
                  type="url"
                  required
                  value={productForm.thumbnail}
                  onChange={(e) => setProductForm({ ...productForm, thumbnail: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={productForm.short_description}
                  onChange={(e) => setProductForm({ ...productForm, short_description: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl cursor-pointer"
                >
                  Lưu Sản Phẩm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa Danh Mục */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white mb-4 border-b border-stone-800 pb-2">
              {editingCategory ? 'Chỉnh Sửa Danh Mục Sản Phẩm' : 'Thêm Mới Danh Mục Sản Phẩm'}
            </h3>
            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-stone-300 block mb-1">Tên danh mục *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Áo Bóng Đá, Giày Chạy Bộ..."
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Đường dẫn slug (URL)</label>
                  <input
                    type="text"
                    placeholder="Tự động tạo nếu để trống"
                    value={categoryForm.slug}
                    onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min={1}
                    value={categoryForm.display_order}
                    onChange={(e) => setCategoryForm({ ...categoryForm, display_order: parseInt(e.target.value) || 1 })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Mô tả danh mục</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tóm tắt danh mục sản phẩm này..."
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl cursor-pointer shadow-lg shadow-red-900/30"
                >
                  {editingCategory ? 'Lưu Thay Đổi' : 'Tạo Danh Mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa Mã Giảm Giá */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white mb-4 border-b border-stone-800 pb-2">
              {editingCoupon ? 'Chỉnh Sửa Mã Giảm Giá' : 'Thêm Mới Mã Giảm Giá Khuyến Mãi'}
            </h3>
            <form onSubmit={handleSaveCoupon} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Mã Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: SPORT20, FREESHIP..."
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white font-mono font-bold uppercase focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Loại giảm giá *</label>
                  <select
                    value={couponForm.discount_type}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as any })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="percentage">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">
                    Giá trị giảm * ({couponForm.discount_type === 'percentage' ? '%' : 'VNĐ'})
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={couponForm.discount_value}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_value: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Đơn hàng tối thiểu (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={couponForm.min_order_amount}
                    onChange={(e) => setCouponForm({ ...couponForm, min_order_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Giảm tối đa (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0 là không giới hạn"
                    value={couponForm.max_discount_amount}
                    onChange={(e) => setCouponForm({ ...couponForm, max_discount_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Giới hạn số lượt dùng *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={couponForm.usage_limit}
                    onChange={(e) => setCouponForm({ ...couponForm, usage_limit: parseInt(e.target.value) || 100 })}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Trạng thái kích hoạt</label>
                <select
                  value={couponForm.status}
                  onChange={(e) => setCouponForm({ ...couponForm, status: parseInt(e.target.value) })}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-red-500"
                >
                  <option value={1}>Kích hoạt (Cho phép khách hàng áp dụng)</option>
                  <option value={0}>Tạm khóa (Không thể sử dụng)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl cursor-pointer shadow-lg shadow-red-900/30"
                >
                  {editingCoupon ? 'Lưu Thay Đổi' : 'Tạo Mã Giảm Giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
