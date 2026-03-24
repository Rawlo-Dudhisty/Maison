'use client';
import Link from 'next/link';
import { useAuthStore, useCartStore, useWishlistStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const { count }        = useCartStore();
  const { ids }          = useWishlistStore();
  const router           = useRouter();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/');
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <div className="text-6xl mb-5">👤</div>
        <h2 className="font-display text-3xl font-bold mb-3">Sign in to your account</h2>
        <p className="font-body text-stone-400 mb-8">Access your orders, wishlist, and more</p>
        <Link href="/auth/login"><button className="btn-primary rounded-none px-10 py-4">SIGN IN</button></Link>
      </div>
    );
  }

  const links = [
    { icon: '📦', label: 'My Orders',        sub: 'Track and manage orders',      href: '/orders' },
    { icon: '❤️', label: 'Wishlist',          sub: `${ids.length} items saved`,    href: '/wishlist' },
    { icon: '🛒', label: 'Shopping Bag',      sub: `${count()} items`,             href: '/cart' },
    { icon: '📍', label: 'Saved Addresses',   sub: 'Manage delivery addresses',    href: '#' },
    { icon: '💳', label: 'Payment Methods',   sub: 'Manage cards & UPI',           href: '#' },
    { icon: '⚙️', label: 'Account Settings',  sub: 'Update profile & preferences', href: '#' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-10">
      {/* Profile card */}
      <div className="bg-ink text-white rounded-2xl p-7 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-maison-400 flex items-center justify-center text-2xl font-display font-bold flex-shrink-0">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold">{user.name}</h1>
          <p className="font-body text-sm text-white/60 mt-0.5">{user.email}</p>
          {user.role === 'admin' && <span className="badge bg-maison-400 text-white mt-1 inline-block">ADMIN</span>}
        </div>
      </div>

      {/* Menu links */}
      <div className="space-y-2 mb-6">
        {links.map(item => (
          <Link key={item.label} href={item.href}>
            <div className="bg-white rounded-xl border border-stone-100 px-5 py-4 flex items-center gap-4 hover:border-maison-200 hover:bg-maison-50 transition-all cursor-pointer">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1">
                <p className="font-body font-semibold text-sm">{item.label}</p>
                <p className="font-body text-xs text-stone-400">{item.sub}</p>
              </div>
              <span className="text-stone-300 text-lg">›</span>
            </div>
          </Link>
        ))}
      </div>

      <button onClick={handleLogout} className="w-full btn-outline rounded-xl py-4 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300">
        SIGN OUT
      </button>
    </div>
  );
}
