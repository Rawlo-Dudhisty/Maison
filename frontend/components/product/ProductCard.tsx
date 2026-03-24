'use client';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCartStore, useWishlistStore } from '@/lib/store';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  slug: string;
  name: string;
  brand_name: string;
  price: number;
  mrp: number;
  rating?: number;
  review_count?: number;
  images: string[];
  tag?: string;
  sizes?: string[];
  colors?: { name: string; hex: string }[];
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, items }    = useCartStore();
  const { toggle, has }       = useWishlistStore();
  const discount              = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const inCart                = items.some(i => i.productId === product.id);
  const inWishlist            = has(product.id);
  const image                 = product.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0] || 'M';
    addItem({
      id: `${product.id}-${size}`,
      productId: product.id,
      name: product.name,
      brandName: product.brand_name,
      price: product.price,
      mrp: product.mrp,
      image,
      size,
      color: product.colors?.[0]?.hex || '',
      quantity: 1,
    });
    toast.success('Added to bag!');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
    toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist ❤️');
  };

  return (
    <Link href={`/product/${product.slug}`}>
      <motion.div whileHover={{ y: -5 }} className="card group cursor-pointer">
        {/* Image */}
        <div className="relative overflow-hidden aspect-[3/4] bg-stone-100">
          <Image src={image} alt={product.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:768px) 50vw, 25vw" />
          {product.tag && (
            <span className="absolute top-2 left-2 badge bg-red-500 text-white">{product.tag}</span>
          )}
          <span className="absolute top-2 right-2 badge bg-white text-ink border border-stone-200">{discount}% OFF</span>
          <button onClick={handleWishlist} className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/95 shadow flex items-center justify-center hover:scale-110 transition-transform">
            <span className="text-sm">{inWishlist ? '❤️' : '🤍'}</span>
          </button>
        </div>

        {/* Info */}
        <div className="p-3">
          <p className="font-body text-[10px] font-bold text-maison-400 tracking-wider mb-0.5">{product.brand_name}</p>
          <p className="font-body text-sm font-medium text-ink truncate mb-1.5">{product.name}</p>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-body font-bold text-base">₹{product.price.toLocaleString()}</span>
            <span className="font-body text-xs text-stone-400 line-through">₹{product.mrp.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            {product.rating && (
              <span className="font-body text-xs font-semibold bg-stone-100 px-2 py-0.5 rounded text-ink-light">
                ★ {product.rating}
              </span>
            )}
            <button onClick={handleAddToCart}
              className={`ml-auto text-[11px] font-body font-bold px-3 py-1.5 border transition-all ${inCart ? 'border-green-500 bg-green-50 text-green-600' : 'border-ink text-ink hover:bg-ink hover:text-white'}`}>
              {inCart ? 'IN BAG ✓' : 'ADD'}
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
