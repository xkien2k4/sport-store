import React from 'react';
import { Product } from '../types';
import { Heart, Trash2, ArrowRight } from 'lucide-react';

interface Props {
  wishlistProducts: Product[];
  onRemoveWishlist: (productId: number) => void;
  onSelectProduct: (productId: number) => void;
  onNavigate: (view: string) => void;
  formatPrice: (p: number) => string;
}

export const WishlistView: React.FC<Props> = ({
  wishlistProducts,
  onRemoveWishlist,
  onSelectProduct,
  onNavigate,
  formatPrice,
}) => {
  if (wishlistProducts.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-stone-900 border border-stone-800 text-stone-500 flex items-center justify-center mx-auto">
          <Heart className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white">Chưa có sản phẩm yêu thích</h2>
        <p className="text-xs text-stone-400">
          Hãy bấm vào biểu tượng trái tim trên các sản phẩm thể thao bạn thích để lưu lại và theo dõi giá khuyến mãi.
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
        >
          Khám Phá Sản Phẩm Ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between border-b border-stone-800 pb-4">
        <h1 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
          Sản Phẩm Yêu Thích Của Bạn ({wishlistProducts.length})
        </h1>
        <button
          onClick={() => onNavigate('products')}
          className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer"
        >
          Tiếp tục xem hàng <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlistProducts.map((p) => (
          <div
            key={p.id}
            className="group rounded-2xl bg-stone-900 border border-stone-800 hover:border-stone-700 overflow-hidden flex flex-col transition shadow-sm"
          >
            <div className="relative aspect-square bg-stone-950 overflow-hidden">
              <button
                onClick={() => onRemoveWishlist(p.id)}
                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-stone-900/80 hover:bg-red-600 text-stone-300 hover:text-white flex items-center justify-center transition backdrop-blur-sm cursor-pointer shadow"
                title="Bỏ thích"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <img
                src={p.thumbnail}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold text-red-500 uppercase">{p.brand_name}</div>
                <h3
                  onClick={() => onSelectProduct(p.id)}
                  className="text-xs sm:text-sm font-semibold text-stone-100 hover:text-red-400 cursor-pointer line-clamp-2 mt-1"
                >
                  {p.name}
                </h3>
              </div>
              <div className="mt-4 pt-2 border-t border-stone-800 flex items-center justify-between">
                <span className="text-sm font-bold text-red-500 font-mono">
                  {formatPrice(p.sale_price || p.price)}
                </span>
                <button
                  onClick={() => onSelectProduct(p.id)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Xem ngay
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
