'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import ProductCard from '@/components/product/ProductCard';
import AIChatWidget from '@/components/ai/AIChatWidget';

const BANNERS = [
  { title: 'End of Season Sale', subtitle: 'Up to 80% off on top brands', cta: 'Shop Now', href: '/shop', bg: 'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)', accent: '#e94560' },
  { title: 'New Arrivals', subtitle: 'Fresh styles every week', cta: 'Explore', href: '/shop?sort=newest', bg: 'linear-gradient(135deg,#2d1b69 0%,#11998e 100%)', accent: '#ffd700' },
  { title: 'Ethnic Elegance', subtitle: 'Celebrate tradition in style', cta: 'Browse', href: '/shop?category=ethnic', bg: 'linear-gradient(135deg,#8b0000 0%,#c0392b 50%,#f39c12 100%)', accent: '#fff' },
];

const QUICK_CATS = [
  { name: 'Women',     emoji: '👗', slug: 'women',       bg: '#FFF0F5' },
  { name: 'Men',       emoji: '👔', slug: 'men',         bg: '#F0F5FF' },
  { name: 'Kids',      emoji: '🧸', slug: 'kids',        bg: '#FFFAF0' },
  { name: 'Ethnic',    emoji: '🪷', slug: 'ethnic',      bg: '#FFF5F0' },
  { name: 'Footwear',  emoji: '👟', slug: 'footwear',    bg: '#F0FFF5' },
  { name: 'Sports',    emoji: '🏃', slug: 'sports',      bg: '#F5F0FF' },
  { name: 'Accessories', emoji: '👜', slug: 'accessories', bg: '#FFFFF0' },
  { name: 'Beauty',    emoji: '💄', slug: 'beauty',      bg: '#FFF0FF' },
];

const SAMPLE_PRODUCTS = [
  { id: '1', slug: 'floral-wrap-dress', name: 'Floral Wrap Dress', brand_name: 'Zara', price: 1899, mrp: 3499, rating: 4.5, review_count: 234, images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80'], tag: 'Bestseller', sizes: ['XS','S','M','L','XL'], colors: [{name:'Rose',hex:'#E8B4B8'}] },
  { id: '2', slug: 'straight-fit-jeans', name: 'Straight Fit Jeans', brand_name: "Levi's", price: 2299, mrp: 3999, rating: 4.6, review_count: 567, images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80'], tag: 'Trending', sizes: ['28','30','32','34'], colors: [{name:'Blue',hex:'#1A5276'}] },
  { id: '3', slug: 'embroidered-kurta-set', name: 'Embroidered Kurta Set', brand_name: 'Biba', price: 2499, mrp: 4499, rating: 4.7, review_count: 412, images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80'], tag: 'Bestseller', sizes: ['S','M','L','XL'], colors: [{name:'Lilac',hex:'#F0E6FF'}] },
  { id: '4', slug: 'running-sneakers', name: 'Running Sneakers', brand_name: 'Nike', price: 4999, mrp: 7999, rating: 4.8, review_count: 1023, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80'], tag: 'Bestseller', sizes: ['7','8','9','10'], colors: [{name:'White',hex:'#FFFFFF'}] },
  { id: '5', slug: 'silk-saree-blouse', name: 'Silk Saree with Blouse', brand_name: 'Nalli', price: 5999, mrp: 9999, rating: 4.9, review_count: 678, images: ['https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=500&q=80'], tag: 'Premium', sizes: ['Free Size'], colors: [{name:'Red',hex:'#C0392B'}] },
  { id: '6', slug: 'yoga-leggings', name: 'Yoga Leggings', brand_name: 'Puma', price: 1499, mrp: 2499, rating: 4.6, review_count: 534, images: ['https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500&q=80'], tag: 'Hot', sizes: ['XS','S','M','L'], colors: [{name:'Black',hex:'#2C2C2C'}] },
  { id: '7', slug: 'mens-blazer', name: "Men's Blazer", brand_name: 'Raymond', price: 5499, mrp: 8999, rating: 4.7, review_count: 289, images: ['https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80'], tag: 'Premium', sizes: ['S','M','L','XL'], colors: [{name:'Charcoal',hex:'#2C2C2C'}] },
  { id: '8', slug: 'leather-crossbody-bag', name: 'Leather Crossbody Bag', brand_name: 'Caprese', price: 1999, mrp: 3499, rating: 4.6, review_count: 345, images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80'], tag: 'Premium', sizes: ['One Size'], colors: [{name:'Brown',hex:'#8B4513'}] },
];

export default function HomePage() {
  const [bannerIdx, setBannerIdx] = useState(0);
  const banner = BANNERS[bannerIdx];

  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="bg-[#fafaf8]">
      {/* Hero Banner */}
      <div style={{ background: banner.bg }} className="relative h-[420px] md:h-[480px] flex items-center px-8 md:px-16 transition-all duration-700 overflow-hidden">
        <motion.div key={bannerIdx} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <p style={{ color: banner.accent }} className="font-body text-xs tracking-[5px] font-semibold mb-3">MAISON EXCLUSIVE</p>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-3">{banner.title}</h1>
          <p className="font-body text-white/75 text-lg mb-8">{banner.subtitle}</p>
          <Link href={banner.href}>
            <button style={{ background: banner.accent, color: banner.accent === '#fff' ? '#1a1a1a' : '#fff' }} className="btn-primary rounded-none">{banner.cta}</button>
          </Link>
        </motion.div>
        {/* Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {BANNERS.map((_, i) => (
            <button key={i} onClick={() => setBannerIdx(i)}
              className="h-2 rounded-full transition-all duration-300"
              style={{ width: i === bannerIdx ? 28 : 8, background: i === bannerIdx ? '#fff' : 'rgba(255,255,255,0.4)' }} />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        {/* Quick Category Grid */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3 mb-12">
          {QUICK_CATS.map(cat => (
            <Link key={cat.slug} href={`/shop?category=${cat.slug}`}>
              <motion.div whileHover={{ y: -4 }} style={{ background: cat.bg }}
                className="rounded-xl p-3 md:p-4 text-center cursor-pointer border border-black/5 hover:shadow-md transition-shadow">
                <div className="text-2xl md:text-3xl mb-1.5">{cat.emoji}</div>
                <div className="font-body text-xs font-600 text-ink">{cat.name}</div>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Trending Section */}
        <div className="flex justify-between items-baseline mb-6">
          <div>
            <h2 className="font-display text-3xl font-bold">Trending Now</h2>
            <p className="font-body text-xs text-ink-muted mt-1 tracking-wide">Curated picks this season</p>
          </div>
          <Link href="/shop" className="font-body text-xs font-semibold text-maison-400 tracking-widest hover:text-maison-600">VIEW ALL →</Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          {SAMPLE_PRODUCTS.map((product, i) => (
            <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>

        {/* Promo Banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          <div className="rounded-xl p-7 text-white" style={{ background: 'linear-gradient(135deg,#2d1b69,#11998e)' }}>
            <p className="font-body text-[10px] tracking-[4px] text-yellow-300 font-semibold mb-2">SPECIAL OFFER</p>
            <h3 className="font-display text-3xl font-bold mb-1">Ethnic Wear</h3>
            <p className="font-body text-sm text-white/75 mb-5">Flat 40% off on all sarees & kurtas</p>
            <Link href="/shop?category=ethnic"><button className="bg-yellow-300 text-ink px-5 py-2.5 font-body text-xs font-bold tracking-widest rounded-none">EXPLORE</button></Link>
          </div>
          <div className="rounded-xl p-7 text-white" style={{ background: 'linear-gradient(135deg,#1a1a1a,#434343)' }}>
            <p className="font-body text-[10px] tracking-[4px] text-maison-400 font-semibold mb-2">NEW COLLECTION</p>
            <h3 className="font-display text-3xl font-bold mb-1">Men's Formals</h3>
            <p className="font-body text-sm text-white/75 mb-5">Premium blazers & shirts from ₹1,499</p>
            <Link href="/shop?category=men"><button className="btn-gold px-5 py-2.5 rounded-none">SHOP NOW</button></Link>
          </div>
        </div>

        {/* AI Style Banner */}
        <div className="rounded-xl overflow-hidden border border-maison-200 bg-gradient-to-r from-maison-50 to-white p-8 flex flex-col md:flex-row items-center gap-6 mb-4">
          <div className="text-4xl">✨</div>
          <div className="flex-1">
            <h3 className="font-display text-2xl font-bold mb-1">Meet Your AI Stylist</h3>
            <p className="font-body text-sm text-ink-muted">Get personalized outfit recommendations, styling tips, and trend advice powered by AI.</p>
          </div>
          <button onClick={() => document.getElementById('ai-chat-btn')?.click()} className="btn-gold rounded-none whitespace-nowrap">ASK THE STYLIST</button>
        </div>
      </div>

      {/* Floating AI Chat */}
      <AIChatWidget />
    </div>
  );
}
