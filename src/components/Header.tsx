import React, { useState, useRef, useEffect } from 'react';
import { User, CartItem } from '../types';
import { Search, Heart, ShoppingBag, Shield, User as UserIcon, LogOut, ChevronDown, Phone, MapPin, Sparkles } from 'lucide-react';

interface Props {
  currentUser: User | null;
  cart: CartItem[];
  wishlistIds: number[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onNavigate: (view: string, id?: number) => void;
  onOpenLogin: () => void;
  onOpenRegister?: () => void;
  onLogout: () => void;
  activeView: string;
}

export const Header: React.FC<Props> = ({
  currentUser,
  cart,
  wishlistIds,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  activeView,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-stone-950 text-white shadow-xl border-b border-stone-800">
      {/* Top Bar Khuyến mãi & Hotline */}
      <div className="bg-stone-900 text-stone-300 text-xs py-1.5 px-4 border-b border-stone-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-red-500" />
              <span>Hotline đặt hàng: <strong className="text-white">1900 8899</strong></span>
            </span>
            <span className="hidden sm:flex items-center gap-1.5 text-stone-400">
              <MapPin className="w-3.5 h-3.5 text-red-500" />
              <span>Hệ thống 15 cửa hàng toàn quốc</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-red-600 text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider animate-pulse">
              HOT SALE
            </span>
            <span className="text-stone-300">Freeship đơn từ 500K | Nhập mã <strong className="text-red-400 font-mono">FREESHIP</strong></span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="text-left group cursor-pointer focus:outline-none"
            >
              <div className="flex items-baseline">
                <span className="text-3xl font-black tracking-tighter text-red-600 font-['Teko'] uppercase leading-none">SPORT</span>
                <span className="text-3xl font-black tracking-tighter text-white font-['Teko'] uppercase leading-none">STORE</span>
              </div>
              <div className="text-[10px] text-stone-400 font-medium tracking-widest uppercase -mt-1 group-hover:text-red-400 transition">
                Cửa Hàng Thể Thao Trực Tuyến
              </div>
            </button>
          </div>

          {/* Search Box */}
          <div className="flex-1 max-w-xl hidden md:block">
            <form onSubmit={onSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Tìm áo bóng đá Real Madrid, giày Nike, đồ tập gym..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 text-sm text-stone-100 placeholder-stone-400 rounded-xl pl-4 pr-12 py-2.5 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-red-600 hover:bg-red-500 text-white rounded-lg transition flex items-center justify-center cursor-pointer"
                title="Tìm kiếm"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* User Controls */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Quản trị Admin Shortcut */}
            {currentUser?.role === 'admin' ? (
              <button
                onClick={() => onNavigate(activeView === 'admin' ? 'home' : 'admin')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeView === 'admin'
                    ? 'bg-amber-500 text-black'
                    : 'bg-stone-800 text-amber-400 hover:bg-stone-700 border border-amber-500/30'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">{activeView === 'admin' ? 'Về Web Khách' : 'Trang Admin'}</span>
              </button>
            ) : null}

            {/* Yêu thích */}
            <button
              onClick={() => onNavigate('wishlist')}
              className="relative p-2.5 text-stone-300 hover:text-white hover:bg-stone-800 rounded-xl transition cursor-pointer"
              title="Sản phẩm yêu thích"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Giỏ hàng */}
            <button
              onClick={() => onNavigate('cart')}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md shadow-red-900/20 cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-black text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                    {totalCartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Giỏ hàng</span>
            </button>

            {/* Tài khoản người dùng */}
            {currentUser ? (
              <div className="flex items-center gap-1.5" ref={userMenuRef}>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-700 rounded-xl text-xs font-semibold text-stone-200 transition cursor-pointer"
                    title="Menu tài khoản"
                  >
                    <div className="w-7 h-7 rounded-lg bg-red-600/30 border border-red-500/40 text-red-400 flex items-center justify-center font-bold">
                      {currentUser.fullname.charAt(0)}
                    </div>
                    <span className="hidden lg:inline max-w-[110px] truncate">{currentUser.fullname}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu điều khiển bằng State */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-stone-900 border border-stone-700 rounded-xl shadow-2xl py-1 z-50 text-xs animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="px-4 py-2.5 border-b border-stone-800 bg-stone-950/60 rounded-t-xl">
                        <div className="font-bold text-white truncate">{currentUser.fullname}</div>
                        <div className="text-[11px] text-stone-400 truncate">{currentUser.email}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-stone-800 text-amber-400 text-[10px] font-bold rounded uppercase">
                          {currentUser.role === 'admin' ? 'Quản Trị Viên' : 'Khách Hàng'}
                        </span>
                      </div>

                      {currentUser.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            onNavigate('admin');
                          }}
                          className="w-full text-left px-4 py-2.5 text-amber-400 hover:bg-stone-800 flex items-center gap-2 font-bold cursor-pointer transition"
                        >
                          <Shield className="w-4 h-4" /> Quản Trị Hệ Thống (Admin)
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('orders');
                        }}
                        className="w-full text-left px-4 py-2 text-stone-300 hover:bg-stone-800 hover:text-white flex items-center gap-2 cursor-pointer transition"
                      >
                        <ShoppingBag className="w-4 h-4 text-red-500" /> Đơn hàng của tôi
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('profile');
                        }}
                        className="w-full text-left px-4 py-2 text-stone-300 hover:bg-stone-800 hover:text-white flex items-center gap-2 cursor-pointer transition"
                      >
                        <UserIcon className="w-4 h-4 text-blue-400" /> Thông tin tài khoản
                      </button>

                      <div className="border-t border-stone-800 my-1"></div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2.5 text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 font-bold cursor-pointer transition"
                      >
                        <LogOut className="w-4 h-4" /> Đăng xuất tài khoản
                      </button>
                    </div>
                  )}
                </div>

                {/* Nút đăng xuất nhanh 1 chạm */}
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-xl transition cursor-pointer"
                  title="Đăng xuất nhanh"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onOpenLogin}
                  className="px-3 py-2 border border-stone-700 hover:border-stone-500 text-stone-200 rounded-xl text-xs font-semibold hover:bg-stone-800 transition cursor-pointer"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={onOpenRegister || onOpenLogin}
                  className="hidden sm:inline-block px-3 py-2 bg-stone-900 hover:bg-stone-800 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Đăng ký
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Mobile Search input */}
        <div className="mt-2.5 md:hidden">
          <form onSubmit={onSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Tìm đồ thể thao..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-stone-900 border border-stone-700 text-xs text-stone-100 placeholder-stone-400 rounded-xl pl-3 pr-10 py-2 focus:outline-none focus:border-red-500"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-2.5 bg-red-600 text-white rounded-lg flex items-center justify-center cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
};
