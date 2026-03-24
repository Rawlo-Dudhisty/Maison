'use client';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/lib/store';

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQty, total, count } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={toggleCart} className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h2 className="font-display text-xl font-bold">Shopping Bag ({count()})</h2>
              <button onClick={toggleCart} className="p-2 hover:bg-stone-100 rounded-full text-lg">✕</button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4">🛒</div>
                  <p className="font-display text-xl font-bold mb-2">Your bag is empty</p>
                  <p className="font-body text-sm text-stone-400 mb-6">Add items you love</p>
                  <button onClick={toggleCart} className="btn-primary">START SHOPPING</button>
                </div>
              ) : (
                items.map(item => (
                  <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                    <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-[10px] text-maison-400 font-bold tracking-wider">{item.brandName}</p>
                      <p className="font-body text-sm font-semibold truncate">{item.name}</p>
                      <p className="font-body text-xs text-stone-400 mt-0.5">Size: {item.size}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-stone-200 rounded">
                          <button onClick={() => updateQty(item.productId, item.size, item.quantity - 1)} className="w-7 h-7 text-sm hover:bg-stone-100">−</button>
                          <span className="w-7 text-center text-sm font-body font-semibold">{item.quantity}</span>
                          <button onClick={() => updateQty(item.productId, item.size, item.quantity + 1)} className="w-7 h-7 text-sm hover:bg-stone-100">+</button>
                        </div>
                        <span className="font-body font-bold text-sm">₹{(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                    <button onClick={() => removeItem(item.productId, item.size)} className="text-stone-300 hover:text-red-400 text-sm mt-1 flex-shrink-0">✕</button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t px-5 py-4 space-y-3">
                <div className="flex justify-between font-body text-sm">
                  <span className="text-stone-500">Delivery</span>
                  <span className="text-green-600 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between font-body">
                  <span className="font-bold text-base">Total</span>
                  <span className="font-bold text-lg">₹{total().toLocaleString()}</span>
                </div>
                <Link href="/cart" onClick={toggleCart}>
                  <button className="w-full btn-primary rounded-none py-4 text-sm">PROCEED TO CHECKOUT</button>
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
