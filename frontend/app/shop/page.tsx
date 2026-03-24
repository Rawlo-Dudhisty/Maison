'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import ProductCard from '@/components/product/ProductCard';
import { aiSearchApi } from '@/lib/api';

const CATEGORIES = ['All','Women','Men','Kids','Ethnic','Western','Sports','Accessories','Footwear','Beauty'];
const SORT_OPTIONS = [
  { value: 'popular',    label: 'Most Popular' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'price-asc',  label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'discount',   label: 'Best Discount' },
  { value: 'newest',     label: 'Newest First' },
];

const ALL_PRODUCTS = [
  { id:'1', slug:'floral-wrap-dress', name:'Floral Wrap Dress', brand_name:'Zara', price:1899, mrp:3499, rating:4.5, review_count:234, images:['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80'], tag:'Bestseller', sizes:['XS','S','M','L','XL'], colors:[{name:'Rose',hex:'#E8B4B8'}], category:'women' },
  { id:'2', slug:'high-waist-palazzo', name:'High-Waist Palazzo Pants', brand_name:'H&M', price:999, mrp:1799, rating:4.2, review_count:189, images:['https://images.unsplash.com/photo-1594938298603-c8148c4b4e41?w=500&q=80'], tag:'New', sizes:['S','M','L','XL'], colors:[{name:'Navy',hex:'#2C3E50'}], category:'women' },
  { id:'3', slug:'embroidered-kurta-set', name:'Embroidered Kurta Set', brand_name:'Biba', price:2499, mrp:4499, rating:4.7, review_count:412, images:['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80'], tag:'Bestseller', sizes:['S','M','L','XL'], colors:[{name:'Lilac',hex:'#F0E6FF'}], category:'ethnic' },
  { id:'4', slug:'straight-fit-jeans', name:'Straight Fit Jeans', brand_name:"Levi's", price:2299, mrp:3999, rating:4.6, review_count:567, images:['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80'], tag:'Trending', sizes:['28','30','32','34'], colors:[{name:'Blue',hex:'#1A5276'}], category:'men' },
  { id:'5', slug:'slim-fit-shirt', name:'Slim Fit Formal Shirt', brand_name:'Van Heusen', price:1499, mrp:2499, rating:4.4, review_count:234, images:['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80'], tag:'', sizes:['S','M','L','XL'], colors:[{name:'White',hex:'#FDFEFE'}], category:'men' },
  { id:'6', slug:'kids-cartoon-hoodie', name:'Kids Cartoon Hoodie', brand_name:'H&M Kids', price:799, mrp:1399, rating:4.5, review_count:123, images:['https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=500&q=80'], tag:'Cute', sizes:['2-3Y','4-5Y','6-7Y'], colors:[{name:'Pink',hex:'#FF6B9D'}], category:'kids' },
  { id:'7', slug:'leather-crossbody-bag', name:'Leather Crossbody Bag', brand_name:'Caprese', price:1999, mrp:3499, rating:4.6, review_count:345, images:['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80'], tag:'Premium', sizes:['One Size'], colors:[{name:'Brown',hex:'#8B4513'}], category:'accessories' },
  { id:'8', slug:'running-sneakers', name:'Running Sneakers', brand_name:'Nike', price:4999, mrp:7999, rating:4.8, review_count:1023, images:['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80'], tag:'Bestseller', sizes:['7','8','9','10'], colors:[{name:'White',hex:'#FFFFFF'}], category:'footwear' },
  { id:'9', slug:'silk-saree-blouse', name:'Silk Saree with Blouse', brand_name:'Nalli', price:5999, mrp:9999, rating:4.9, review_count:678, images:['https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=500&q=80'], tag:'Premium', sizes:['Free Size'], colors:[{name:'Red',hex:'#C0392B'}], category:'ethnic' },
  { id:'10', slug:'sports-track-pants', name:'Sports Track Pants', brand_name:'Adidas', price:1799, mrp:2999, rating:4.4, review_count:445, images:['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=500&q=80'], tag:'', sizes:['S','M','L','XL'], colors:[{name:'Black',hex:'#2C2C2C'}], category:'sports' },
  { id:'11', slug:'floral-maxi-skirt', name:'Floral Maxi Skirt', brand_name:'Forever 21', price:1199, mrp:1999, rating:4.1, review_count:167, images:['https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80'], tag:'New', sizes:['XS','S','M','L'], colors:[{name:'Blush',hex:'#FFB7C5'}], category:'women' },
  { id:'12', slug:'mens-blazer', name:"Men's Blazer", brand_name:'Raymond', price:5499, mrp:8999, rating:4.7, review_count:289, images:['https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80'], tag:'Premium', sizes:['S','M','L','XL'], colors:[{name:'Charcoal',hex:'#2C2C2C'}], category:'men' },
  { id:'13', slug:'gold-hoop-earrings', name:'Gold Hoop Earrings', brand_name:'Tanishq', price:2999, mrp:4999, rating:4.8, review_count:534, images:['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80'], tag:'Bestseller', sizes:['One Size'], colors:[{name:'Gold',hex:'#FFD700'}], category:'accessories' },
  { id:'14', slug:'face-cream', name:'Moisturizing Face Cream', brand_name:'Lakme', price:599, mrp:899, rating:4.3, review_count:892, images:['https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500&q=80'], tag:'Trending', sizes:['50ml','100ml'], colors:[], category:'beauty' },
  { id:'15', slug:'yoga-leggings', name:'Yoga Leggings', brand_name:'Puma', price:1499, mrp:2499, rating:4.6, review_count:534, images:['https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500&q=80'], tag:'Hot', sizes:['XS','S','M','L'], colors:[{name:'Black',hex:'#2C2C2C'}], category:'sports' },
  { id:'16', slug:'anarkali-suit', name:'Anarkali Suit Set', brand_name:'W for Woman', price:3499, mrp:5999, rating:4.6, review_count:345, images:['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&q=80'], tag:'', sizes:['S','M','L','XL'], colors:[{name:'Red',hex:'#C0392B'}], category:'ethnic' },
  { id:'17', slug:'kids-denim-overalls', name:'Kids Denim Overalls', brand_name:'Gini & Jony', price:699, mrp:1199, rating:4.4, review_count:210, images:['https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=500&q=80'], tag:'Cute', sizes:['3-4Y','5-6Y','7-8Y'], colors:[{name:'Blue',hex:'#1A5276'}], category:'kids' },
  { id:'18', slug:'canvas-sneakers', name:'Slip-On Canvas Shoes', brand_name:'Vans', price:2799, mrp:4499, rating:4.5, review_count:678, images:['https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80'], tag:'', sizes:['6','7','8','9','10'], colors:[{name:'White',hex:'#FFFFFF'}], category:'footwear' },
  { id:'19', slug:'polo-tshirt', name:'Casual Polo T-Shirt', brand_name:'U.S. Polo', price:899, mrp:1499, rating:4.3, review_count:789, images:['https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&q=80'], tag:'Hot', sizes:['S','M','L','XL'], colors:[{name:'Red',hex:'#F44336'}], category:'men' },
  { id:'20', slug:'ruffle-blouse', name:'Ruffle Sleeve Blouse', brand_name:'Mango', price:1299, mrp:2199, rating:4.3, review_count:156, images:['https://images.unsplash.com/photo-1564584217132-2271feaeb3c5?w=500&q=80'], tag:'', sizes:['XS','S','M','L'], colors:[{name:'White',hex:'#FDFEFE'}], category:'women' },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const [sort, setSort]             = useState('popular');
  const [maxPrice, setMaxPrice]     = useState(10000);
  const [aiSearch, setAiSearch]     = useState('');
  const [aiLoading, setAiLoading]   = useState(false);

  const categoryParam = searchParams.get('category') || 'all';
  const searchParam   = searchParams.get('search') || '';
  const activeCategory = CATEGORIES.find(c => c.toLowerCase() === categoryParam.toLowerCase()) || 'All';

  let products = ALL_PRODUCTS
    .filter(p => activeCategory === 'All' || p.category === activeCategory.toLowerCase())
    .filter(p => !searchParam || p.name.toLowerCase().includes(searchParam.toLowerCase()) || p.brand_name.toLowerCase().includes(searchParam.toLowerCase()))
    .filter(p => p.price <= maxPrice)
    .sort((a, b) => {
      if (sort === 'price-asc')  return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating')     return b.rating - a.rating;
      if (sort === 'discount')   return (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp;
      return b.review_count - a.review_count;
    });

  const handleAiSearch = async () => {
    if (!aiSearch.trim()) return;
    setAiLoading(true);
    try {
      const res = await aiSearchApi.keyword({ query: aiSearch, limit: 20 });
      // In production this would replace products with AI results
    } catch { /* fallback to normal search */ }
    finally { setAiLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
      {/* AI Search Bar */}
      <div className="bg-gradient-to-r from-ink to-stone-800 rounded-xl p-4 mb-6 flex gap-3 items-center">
        <span className="text-xl">✨</span>
        <input value={aiSearch} onChange={e => setAiSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAiSearch()}
          placeholder="Try AI search: 'flowy summer dress under ₹2000' or 'office wear for men'"
          className="flex-1 bg-transparent text-white placeholder-white/40 text-sm font-body focus:outline-none" />
        <button onClick={handleAiSearch} disabled={aiLoading}
          className="bg-maison-400 text-white px-4 py-2 text-xs font-body font-bold tracking-wider rounded-lg hover:bg-maison-500 disabled:opacity-50">
          {aiLoading ? '...' : 'AI SEARCH'}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="w-52 flex-shrink-0 hidden md:block">
          <div className="bg-white rounded-xl border border-stone-100 p-5 sticky top-24">
            <h3 className="font-body text-xs font-bold tracking-[3px] text-stone-400 mb-4">CATEGORY</h3>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => router.push(cat === 'All' ? '/shop' : `/shop?category=${cat.toLowerCase()}`)}
                className={`block w-full text-left py-2 pl-3 text-sm font-body border-l-2 transition-all mb-0.5 ${activeCategory === cat ? 'border-maison-400 text-maison-500 font-semibold' : 'border-transparent text-stone-500 hover:text-ink hover:border-stone-300'}`}>
                {cat}
              </button>
            ))}
            <div className="border-t border-stone-100 mt-4 pt-4">
              <h3 className="font-body text-xs font-bold tracking-[3px] text-stone-400 mb-3">MAX PRICE</h3>
              <div className="flex justify-between text-xs font-body text-stone-500 mb-2">
                <span>₹0</span><span>₹{maxPrice.toLocaleString()}</span>
              </div>
              <input type="range" min="500" max="10000" step="500" value={maxPrice} onChange={e => setMaxPrice(+e.target.value)}
                className="w-full accent-maison-400" />
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-5">
            <h1 className="font-display text-2xl font-bold">
              {activeCategory === 'All' ? 'All Products' : activeCategory}
              <span className="font-body text-sm font-normal text-stone-400 ml-2">({products.length})</span>
            </h1>
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="border border-stone-200 rounded-lg px-3 py-2 text-xs font-body bg-white focus:outline-none focus:border-maison-400">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-display text-2xl font-bold mb-2">No products found</h3>
              <p className="font-body text-sm text-stone-400">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return <Suspense fallback={<div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-maison-400 border-t-transparent rounded-full animate-spin" /></div>}><ShopContent /></Suspense>;
}
