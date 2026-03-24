'use client';
import Link from 'next/link';
import { useWishlistStore } from '@/lib/store';
import toast from 'react-hot-toast';

// All sample products from shop page
const ALL_PRODUCTS: any[] = [
  { id:'1', slug:'floral-wrap-dress', name:'Floral Wrap Dress', brand_name:'Zara', price:1899, mrp:3499, rating:4.5, review_count:234, images:['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80'], tag:'Bestseller', sizes:['XS','S','M','L','XL'] },
  { id:'3', slug:'embroidered-kurta-set', name:'Embroidered Kurta Set', brand_name:'Biba', price:2499, mrp:4499, rating:4.7, review_count:412, images:['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80'], tag:'Bestseller', sizes:['S','M','L','XL'] },
  { id:'8', slug:'running-sneakers', name:'Running Sneakers', brand_name:'Nike', price:4999, mrp:7999, rating:4.8, review_count:1023, images:['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80'], tag:'Bestseller', sizes:['7','8','9','10'] },
];

export default function WishlistPage() {
  const { ids, toggle } = useWishlistStore();
  const wishlisted = ALL_PRODUCTS.filter(p => ids.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-2">My Wishlist</h1>
      <p className="font-body text-sm text-stone-400 mb-8">{ids.length} item{ids.length !== 1 ? 's' : ''} saved</p>
      {wishlisted.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-5">🤍</div>
          <h2 className="font-display text-3xl font-bold mb-3">Your wishlist is empty</h2>
          <p className="font-body text-stone-400 mb-8">Save items you love for later</p>
          <Link href="/shop"><button className="btn-primary rounded-none px-10 py-4">START SHOPPING</button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {wishlisted.map(product => {
            const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            return (
              <div key={product.id} className="card group">
                <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-2 right-2 badge bg-white text-ink border border-stone-200">{discount}% OFF</span>
                  <button onClick={() => { toggle(product.id); toast.success('Removed from wishlist'); }}
                    className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform shadow">❤️</button>
                </div>
                <div className="p-3">
                  <p className="font-body text-[10px] font-bold text-maison-400 tracking-wider">{product.brand_name}</p>
                  <p className="font-body text-sm font-semibold truncate">{product.name}</p>
                  <p className="font-body font-bold mt-1">₹{product.price.toLocaleString()} <span className="text-xs text-stone-400 line-through font-normal">₹{product.mrp.toLocaleString()}</span></p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
