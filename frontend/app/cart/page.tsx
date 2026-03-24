'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCartStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeItem, updateQty, total, clearCart } = useCartStore();
  const router = useRouter();
  const discount = items.reduce((s, i) => s + (i.mrp - i.price) * i.quantity, 0);

  const handleCheckout = () => {
    toast.success('Redirecting to checkout…');
    router.push('/orders/checkout');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-8">Shopping Bag</h1>
      {items.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-7xl mb-5">🛒</div>
          <h2 className="font-display text-3xl font-bold mb-3">Your bag is empty</h2>
          <p className="font-body text-stone-400 mb-8">Add items to get started</p>
          <Link href="/shop"><button className="btn-primary rounded-none px-10 py-4">CONTINUE SHOPPING</button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <motion.div key={`${item.productId}-${item.size}`} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-stone-100 p-4 flex gap-4">
                <div className="relative w-24 h-28 rounded-lg overflow-hidden flex-shrink-0 bg-stone-100">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-body text-[10px] font-bold text-maison-400 tracking-wider">{item.brandName}</p>
                  <p className="font-body font-semibold text-base">{item.name}</p>
                  <p className="font-body text-xs text-stone-400 mt-0.5">Size: {item.size}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center border border-stone-200 rounded">
                      <button onClick={() => updateQty(item.productId, item.size, item.quantity - 1)} className="w-8 h-8 text-sm hover:bg-stone-50">−</button>
                      <span className="w-8 text-center font-body font-semibold text-sm">{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.size, item.quantity + 1)} className="w-8 h-8 text-sm hover:bg-stone-50">+</button>
                    </div>
                    <div>
                      <span className="font-body font-bold text-lg">₹{(item.price * item.quantity).toLocaleString()}</span>
                      <span className="font-body text-xs text-stone-300 line-through ml-2">₹{(item.mrp * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => { removeItem(item.productId, item.size); toast.success('Removed from bag'); }}
                  className="text-stone-300 hover:text-red-400 transition-colors self-start text-lg p-1">✕</button>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-xl border border-stone-100 p-6 sticky top-24">
              <h2 className="font-body text-sm font-bold tracking-[3px] text-stone-400 mb-5 pb-4 border-b">ORDER SUMMARY</h2>
              <div className="space-y-3 mb-5">
                <div className="flex justify-between font-body text-sm"><span className="text-stone-500">Subtotal ({items.reduce((s,i)=>s+i.quantity,0)} items)</span><span>₹{total().toLocaleString()}</span></div>
                <div className="flex justify-between font-body text-sm"><span className="text-stone-500">Delivery</span><span className="text-green-600 font-semibold">FREE</span></div>
                <div className="flex justify-between font-body text-sm"><span className="text-stone-500">Discount saved</span><span className="text-red-500 font-semibold">-₹{discount.toLocaleString()}</span></div>
              </div>
              <div className="border-t pt-4 mb-5 flex justify-between font-body font-bold text-lg">
                <span>Total</span><span>₹{total().toLocaleString()}</span>
              </div>
              <button onClick={handleCheckout} className="w-full btn-primary rounded-none py-4 text-sm">PLACE ORDER</button>
              <Link href="/shop"><button className="w-full btn-outline rounded-none py-3 text-xs mt-3">CONTINUE SHOPPING</button></Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
