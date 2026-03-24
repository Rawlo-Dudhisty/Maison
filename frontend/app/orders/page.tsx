'use client';
import Image from 'next/image';
import { useCartStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { motion } from 'framer-motion';

const STATUS_COLORS: Record<string, string> = {
  Processing: 'bg-yellow-50 text-yellow-600',
  Confirmed:  'bg-blue-50 text-blue-600',
  Shipped:    'bg-purple-50 text-purple-600',
  'In Transit':'bg-indigo-50 text-indigo-600',
  Delivered:  'bg-green-50 text-green-600',
  Cancelled:  'bg-red-50 text-red-600',
};

const MOCK_ORDERS = [
  { id: 'ord-1', order_number: 'ORD-20241210', status: 'Delivered', created_at: '2024-12-10', total: 4398, items: [
    { product_name: 'Floral Wrap Dress', brand_name: 'Zara', unit_price: 1899, quantity: 1, image_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=300&q=80', size: 'M' },
    { product_name: 'Yoga Leggings', brand_name: 'Puma', unit_price: 1499, quantity: 1, image_url: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=300&q=80', size: 'S' },
  ]},
  { id: 'ord-2', order_number: 'ORD-20250115', status: 'In Transit', created_at: '2025-01-15', total: 7298, items: [
    { product_name: 'Straight Fit Jeans', brand_name: "Levi's", unit_price: 2299, quantity: 1, image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=300&q=80', size: '32' },
    { product_name: 'Running Sneakers', brand_name: 'Nike', unit_price: 4999, quantity: 1, image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80', size: '9' },
  ]},
];

export default function OrdersPage() {
  const { items: cartItems, total, clearCart } = useCartStore();
  const [orders, setOrders] = useState(MOCK_ORDERS);

  const placeOrder = () => {
    if (!cartItems.length) { toast.error('Your cart is empty'); return; }
    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: `ORD-${Date.now().toString().slice(-8)}`,
      status: 'Processing',
      created_at: new Date().toISOString().split('T')[0],
      total: total(),
      items: cartItems.map(i => ({ product_name: i.name, brand_name: i.brandName, unit_price: i.price, quantity: i.quantity, image_url: i.image, size: i.size })),
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    toast.success('🎉 Order placed successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl font-bold">My Orders</h1>
        {cartItems.length > 0 && (
          <button onClick={placeOrder} className="btn-gold rounded-none">PLACE ORDER (₹{total().toLocaleString()})</button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="font-display text-2xl font-bold mb-2">No orders yet</h2>
          <p className="font-body text-stone-400">Your placed orders will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div key={order.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="bg-white rounded-xl border border-stone-100 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-body font-bold text-sm">{order.order_number}</p>
                  <p className="font-body text-xs text-stone-400 mt-0.5">Placed on {order.created_at}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${STATUS_COLORS[order.status] || 'bg-stone-50 text-stone-500'}`}>{order.status}</span>
                  <p className="font-body font-bold text-base mt-1">₹{order.total.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {order.items.map((item, j) => (
                  <div key={j} className="flex gap-3 items-center bg-stone-50 rounded-lg p-3 flex-shrink-0 border border-stone-100 min-w-[180px]">
                    <div className="relative w-12 h-14 rounded overflow-hidden flex-shrink-0">
                      <Image src={item.image_url} alt={item.product_name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="font-body text-[10px] font-bold text-maison-400">{item.brand_name}</p>
                      <p className="font-body text-xs font-semibold max-w-[120px] leading-tight">{item.product_name}</p>
                      <p className="font-body text-xs text-stone-400 mt-0.5">Size: {item.size} · Qty: {item.quantity}</p>
                      <p className="font-body text-xs font-bold mt-0.5">₹{item.unit_price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
