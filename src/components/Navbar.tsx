import React from 'react';
import { Category } from '../types';
import { Home, Flame, Sparkles } from 'lucide-react';

interface Props {
  categories: Category[];
  selectedCategory: number | null;
  onSelectCategory: (catId: number | null) => void;
  activeView: string;
  onNavigate: (view: string) => void;
}

export const Navbar: React.FC<Props> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  activeView,
  onNavigate,
}) => {
  return (
    <nav className="bg-stone-900 border-b border-stone-800 text-stone-200 sticky top-[69px] z-30 overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 text-xs font-semibold whitespace-nowrap">
        {/* Trang chủ */}
        <button
          onClick={() => {
            onSelectCategory(null);
            onNavigate('home');
          }}
          className={`flex items-center gap-1.5 py-3 px-3 transition border-b-2 cursor-pointer ${
            activeView === 'home' && selectedCategory === null
              ? 'border-red-500 text-red-500 font-bold bg-stone-800/40'
              : 'border-transparent text-stone-300 hover:text-white hover:bg-stone-800/20'
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          <span>TRANG CHỦ</span>
        </button>

        {/* Tất cả sản phẩm */}
        <button
          onClick={() => {
            onSelectCategory(null);
            onNavigate('products');
          }}
          className={`py-3 px-3 transition border-b-2 cursor-pointer ${
            activeView === 'products' && selectedCategory === null
              ? 'border-red-500 text-red-500 font-bold bg-stone-800/40'
              : 'border-transparent text-stone-300 hover:text-white hover:bg-stone-800/20'
          }`}
        >
          TẤT CẢ SẢN PHẨM
        </button>

        {/* Các danh mục thể thao */}
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              onSelectCategory(cat.id);
              onNavigate('products');
            }}
            className={`py-3 px-3 transition border-b-2 cursor-pointer ${
              activeView === 'products' && selectedCategory === cat.id
                ? 'border-red-500 text-red-500 font-bold bg-stone-800/40'
                : 'border-transparent text-stone-300 hover:text-white hover:bg-stone-800/20'
            }`}
          >
            {cat.name.toUpperCase()}
          </button>
        ))}

        {/* Khuyến mãi Hot */}
        <button
          onClick={() => {
            onSelectCategory(null);
            onNavigate('products');
          }}
          className="flex items-center gap-1 py-3 px-3 border-b-2 border-transparent text-amber-400 hover:text-amber-300 transition cursor-pointer font-bold"
        >
          <Flame className="w-3.5 h-3.5 text-red-500" />
          <span>SALE 40%</span>
        </button>
      </div>
    </nav>
  );
};
