import React, { useState } from 'react';
import { Product, Category, Brand, CartItem, Order, User, Coupon, Review } from './types';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_CATEGORIES, 
  INITIAL_BRANDS, 
  INITIAL_BANNERS, 
  INITIAL_COUPONS, 
  INITIAL_ORDERS, 
  INITIAL_REVIEWS, 
  INITIAL_USERS 
} from './data/initialData';

import { Header } from './components/Header';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ProductsView } from './components/ProductsView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartView } from './components/CartView';
import { CheckoutView } from './components/CheckoutView';
import { OrdersView } from './components/OrdersView';
import { WishlistView } from './components/WishlistView';
import { ProfileView } from './components/ProfileView';
import { AdminView } from './components/AdminView';
import { LoginModal } from './components/LoginModal';
import { PaymentQrModal } from './components/PaymentQrModal';

export default function App() {
  // Dữ liệu mô phỏng cơ sở dữ liệu MySQL
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [brands] = useState<Brand[]>(INITIAL_BRANDS);
  const [banners] = useState(INITIAL_BANNERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  // Trạng thái phiên làm việc (Session) - Mặc định chưa đăng nhập
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('sport_store_current_user');
      if (saved && saved !== 'null') {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([1, 5, 7]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Điều hướng
  const [activeView, setActiveView] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'register'>('login');
  const [qrModalOrder, setQrModalOrder] = useState<Order | null>(null);

  // Hàm định dạng tiền tệ VNĐ
  const formatPrice = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
  };

  // Điều hướng trang
  const handleNavigate = (view: string, id?: number) => {
    if (view === 'detail' && id) {
      setSelectedProductId(id);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tìm kiếm
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveView('products');
    }
  };

  // Giỏ hàng
  const handleAddToCart = (product: Product, variantId?: number, variantInfo?: string, quantity: number = 1) => {
    const key = `${product.id}_${variantId || 0}`;
    const unitPrice = product.sale_price || product.price;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === key);
      if (existing) {
        return prev.map((item) =>
          item.id === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          id: key,
          product_id: product.id,
          variant_id: variantId,
          name: product.name,
          sku: product.sku,
          thumbnail: product.thumbnail,
          variant_info: variantInfo || 'Tiêu chuẩn',
          price: unitPrice,
          quantity,
          stock: product.stock_quantity,
        },
      ];
    });
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item))
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Áp dụng Voucher
  const handleApplyCoupon = (code: string): boolean => {
    const cp = coupons.find((c) => c.code === code && c.status === 1);
    if (cp) {
      setAppliedCoupon(cp);
      return true;
    }
    return false;
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  // Đặt hàng
  const handleCreateOrder = (orderData: Partial<Order>) => {
    const newOrder: Order = {
      id: orders.length + 1,
      order_code: orderData.order_code || 'SP' + Math.floor(100000 + Math.random() * 900000),
      user_id: currentUser ? currentUser.id : null,
      customer_name: orderData.customer_name || 'Khách hàng',
      customer_email: orderData.customer_email || '',
      customer_phone: orderData.customer_phone || '',
      shipping_address: orderData.shipping_address || '',
      subtotal: orderData.subtotal || 0,
      discount_amount: orderData.discount_amount || 0,
      shipping_fee: orderData.shipping_fee || 0,
      grand_total: orderData.grand_total || 0,
      payment_method: orderData.payment_method || 'cod',
      order_status: 'pending',
      note: orderData.note,
      coupon_code: orderData.coupon_code,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      items: cart.map((c, i) => ({
        id: i + 1,
        order_id: orders.length + 1,
        product_id: c.product_id,
        product_name: c.name,
        variant_info: c.variant_info,
        unit_price: c.price,
        quantity: c.quantity,
        total_price: c.price * c.quantity,
      })),
    };

    // Cập nhật tồn kho và lượt bán
    setProducts((prev) =>
      prev.map((p) => {
        const cartItem = cart.find((c) => c.product_id === p.id);
        if (cartItem) {
          return {
            ...p,
            stock_quantity: Math.max(0, p.stock_quantity - cartItem.quantity),
            sales_count: p.sales_count + cartItem.quantity,
          };
        }
        return p;
      })
    );

    setOrders([newOrder, ...orders]);
    setCart([]);
    setAppliedCoupon(null);
    if (newOrder.payment_method === 'bank_transfer' || newOrder.payment_method === 'momo') {
      setQrModalOrder(newOrder);
    } else {
      alert(`🎉 Chúc mừng bạn đã đặt hàng thành công! Mã đơn hàng: #${newOrder.order_code}`);
    }
    setActiveView('orders');
  };

  // Hủy đơn hàng
  const handleCancelOrder = (orderId: number) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, order_status: 'cancelled' } : o))
    );
  };

  // Yêu thích
  const handleToggleWishlist = (productId: number) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Đánh giá
  const handleAddReview = (productId: number, rating: number, comment: string, authorName?: string) => {
    const prod = products.find((p) => p.id === productId);
    const newReview: Review = {
      id: Date.now(),
      product_id: productId,
      product_name: prod?.name,
      thumbnail: prod?.thumbnail,
      user_id: currentUser ? currentUser.id : 99,
      fullname: authorName || (currentUser ? currentUser.fullname : 'Khách hàng thể thao'),
      rating,
      comment,
      status: 'approved',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  // Quản trị Admin actions
  const handleAddProduct = (newP: Partial<Product>) => {
    const id = products.length + 1;
    const p: Product = {
      id,
      category_id: Number(newP.category_id) || 1,
      brand_id: null,
      name: newP.name || '',
      slug: newP.slug || '',
      sku: newP.sku || 'SP-' + id,
      price: Number(newP.price) || 0,
      sale_price: newP.sale_price ? Number(newP.sale_price) : null,
      thumbnail: newP.thumbnail || '',
      short_description: newP.short_description || '',
      description: newP.description || '',
      stock_quantity: Number(newP.stock_quantity) || 0,
      is_featured: true,
      is_new: true,
      sales_count: 0,
      status: 'active',
      category_name: newP.category_name,
    };
    setProducts([p, ...products]);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleDeleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateOrderStatus = (orderId: number, status: Order['order_status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, order_status: status } : o))
    );
  };

  const handleToggleUserStatus = (userId: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'locked' : 'active' } : u
      )
    );
  };

  const handleAddCategory = (cat: Partial<Category>) => {
    const newCat: Category = {
      id: categories.length + 1,
      name: cat.name || '',
      slug: cat.name?.toLowerCase().replace(/\s+/g, '-') || '',
      display_order: cat.display_order || categories.length + 1,
    };
    setCategories([...categories, newCat]);
  };

  const handleUpdateCategory = (cat: Category) => {
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
  };

  const handleDeleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddCoupon = (cp: Partial<Coupon>) => {
    const newCp: Coupon = {
      id: coupons.length + 1,
      code: cp.code || 'SPORT',
      discount_type: cp.discount_type || 'percentage',
      discount_value: Number(cp.discount_value) || 10,
      min_order_amount: Number(cp.min_order_amount) || 0,
      usage_limit: Number(cp.usage_limit) || 100,
      used_count: 0,
      status: 1,
    };
    setCoupons([newCp, ...coupons]);
  };

  const handleUpdateCoupon = (cp: Coupon) => {
    setCoupons((prev) => prev.map((c) => (c.id === cp.id ? cp : c)));
  };

  const handleDeleteCoupon = (id: number) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const handleRegister = (newUser: User) => {
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    try {
      localStorage.setItem('sport_store_current_user', JSON.stringify(newUser));
    } catch (e) {
      console.error(e);
    }
  };

  const handleModerateReview = (reviewId: number, status: 'approved' | 'hidden') => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status } : r))
    );
  };

  const handleDeleteReview = (reviewId: number) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('sport_store_current_user');
    } catch (e) {
      console.error(e);
    }
    if (activeView === 'profile' || activeView === 'admin') {
      setActiveView('home');
    }
  };

  const handleLogin = (u: User) => {
    setCurrentUser(u);
    try {
      localStorage.setItem('sport_store_current_user', JSON.stringify(u));
    } catch (e) {
      console.error(e);
    }
    if (u.role === 'admin') {
      setActiveView('admin');
    }
  };

  const handleUpdateUser = (updated: Partial<User>) => {
    if (currentUser) {
      const newUser = { ...currentUser, ...updated };
      setCurrentUser(newUser);
      try {
        localStorage.setItem('sport_store_current_user', JSON.stringify(newUser));
      } catch (e) {
        console.error(e);
      }
      setUsers((prev) => prev.map((u) => (u.id === newUser.id ? newUser : u)));
    }
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans">

      {/* Header */}
      <Header
        currentUser={currentUser}
        cart={cart}
        wishlistIds={wishlistIds}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={handleNavigate}
        onOpenLogin={() => {
          setLoginModalMode('login');
          setShowLoginModal(true);
        }}
        onOpenRegister={() => {
          setLoginModalMode('register');
          setShowLoginModal(true);
        }}
        onLogout={handleLogout}
        activeView={activeView}
      />

      {/* Navbar chỉ hiển thị ở giao diện khách hàng */}
      {activeView !== 'admin' && (
        <Navbar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(id) => {
            setSelectedCategory(id);
            setActiveView('products');
          }}
          activeView={activeView}
          onNavigate={handleNavigate}
        />
      )}

      {/* Nội dung trang theo View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {activeView === 'home' && (
          <HomeView
            banners={banners}
            categories={categories}
            products={products}
            brands={brands}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(id) => handleNavigate('detail', id)}
            onSelectCategory={(id) => {
              setSelectedCategory(id);
              setActiveView('products');
            }}
            onNavigate={handleNavigate}
            formatPrice={formatPrice}
          />
        )}

        {activeView === 'products' && (
          <ProductsView
            products={products}
            categories={categories}
            brands={brands}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(id) => handleNavigate('detail', id)}
            formatPrice={formatPrice}
            searchQuery={searchQuery}
          />
        )}

        {activeView === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            reviews={reviews}
            currentUser={currentUser}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onAddReview={handleAddReview}
            onBack={() => handleNavigate('products')}
            formatPrice={formatPrice}
          />
        )}

        {activeView === 'cart' && (
          <CartView
            cart={cart}
            coupons={coupons}
            appliedCoupon={appliedCoupon}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onNavigate={handleNavigate}
            formatPrice={formatPrice}
          />
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            cart={cart}
            currentUser={currentUser}
            appliedCoupon={appliedCoupon}
            onCreateOrder={handleCreateOrder}
            onNavigate={handleNavigate}
            formatPrice={formatPrice}
            onOpenLogin={() => {
              setLoginModalMode('login');
              setShowLoginModal(true);
            }}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={orders}
            reviews={reviews}
            currentUser={currentUser}
            onAddReview={handleAddReview}
            onCancelOrder={handleCancelOrder}
            onNavigate={handleNavigate}
            formatPrice={formatPrice}
            onViewPaymentQr={(order) => setQrModalOrder(order)}
          />
        )}

        {activeView === 'wishlist' && (
          <WishlistView
            wishlistProducts={wishlistProducts}
            onRemoveWishlist={handleToggleWishlist}
            onSelectProduct={(id) => handleNavigate('detail', id)}
            onNavigate={handleNavigate}
            formatPrice={formatPrice}
          />
        )}

        {activeView === 'profile' && (
          currentUser ? (
            <ProfileView
              currentUser={currentUser}
              onUpdateUser={handleUpdateUser}
              onLogout={handleLogout}
            />
          ) : (
            <div className="max-w-md mx-auto text-center py-16 px-4 space-y-4">
              <div className="w-16 h-16 bg-stone-900 border border-stone-800 rounded-2xl flex items-center justify-center mx-auto text-stone-400">
                <span className="text-2xl font-bold">👤</span>
              </div>
              <h2 className="text-lg font-bold text-white">Bạn chưa đăng nhập</h2>
              <p className="text-xs text-stone-400">
                Vui lòng đăng nhập để xem và quản lý thông tin tài khoản của bạn.
              </p>
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-lg shadow-red-900/30"
              >
                Đăng Nhập Ngay
              </button>
            </div>
          )
        )}

        {activeView === 'admin' && (
          <AdminView
            products={products}
            categories={categories}
            orders={orders}
            users={users}
            coupons={coupons}
            reviews={reviews}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onToggleUserStatus={handleToggleUserStatus}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            onAddCoupon={handleAddCoupon}
            onUpdateCoupon={handleUpdateCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            onModerateReview={handleModerateReview}
            onDeleteReview={handleDeleteReview}
            formatPrice={formatPrice}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modal Đăng Nhập & Đăng Ký */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        users={users}
        initialMode={loginModalMode}
      />

      {/* Modal Quét Mã QR MB Bank & Momo */}
      <PaymentQrModal
        order={qrModalOrder}
        isOpen={Boolean(qrModalOrder)}
        onClose={() => setQrModalOrder(null)}
        formatPrice={formatPrice}
      />

    </div>
  );
}
