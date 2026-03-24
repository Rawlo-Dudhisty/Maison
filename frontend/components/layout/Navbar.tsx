'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCartStore, useAuthStore, useWishlistStore } from '@/lib/store'
import CartDrawer from '@/components/ui/CartDrawer'

const NAV_LINKS = [
  { label: 'Women', href: '/shop?category=women' },
  { label: 'Men', href: '/shop?category=men' },
  { label: 'Kids', href: '/shop?category=kids' },
  { label: 'Ethnic', href: '/shop?category=ethnic' },
  { label: 'Western', href: '/shop?category=western' },
  { label: 'Sports', href: '/shop?category=sports' },
  { label: 'Accessories', href: '/shop?category=accessories' },
  { label: 'Footwear', href: '/shop?category=footwear' },
  { label: 'Beauty', href: '/shop?category=beauty' }
]

export default function Navbar() {

  const router = useRouter()
  const { count, toggleCart } = useCartStore()
  const { ids } = useWishlistStore()
  const { user, logout } = useAuthStore()

  const [search, setSearch] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 5)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!search.trim()) return
    router.push(`/shop?search=${encodeURIComponent(search)}`)
  }

  return (
    <>
      <nav className={`sticky top-0 z-50 bg-white transition-all ${scrolled ? 'shadow-lg' : 'shadow-sm'}`}>

        {/* ---------- TOP BAR ---------- */}

        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center h-[70px] gap-4">

          {/* Logo */}

          <Link href="/" className="flex flex-col leading-none">
            <span className="text-2xl font-bold tracking-[4px] text-black">MAISON</span>
            <span className="text-[9px] tracking-[5px] text-gray-500">FASHION HOUSE</span>
          </Link>

          {/* Search */}

          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-xl mx-6 relative"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brands, products, styles..."
              className="w-full rounded-full border border-gray-200 bg-gray-50 px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />

            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-lg"
            >
              🔍
            </button>
          </form>

          {/* Actions */}

          <div className="flex items-center gap-3">

            {/* Wishlist */}

            <Link
              href="/wishlist"
              className="relative p-2 hover:bg-gray-100 rounded-full transition"
            >
              ❤️
              {ids.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {ids.length}
                </span>
              )}
            </Link>

            {/* Cart */}

            <button
              onClick={toggleCart}
              className="relative p-2 hover:bg-gray-100 rounded-full transition"
            >
              🛒
              {count() > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {count()}
                </span>
              )}
            </button>

            {/* Orders */}

            <Link
              href="/orders"
              className="hidden md:flex items-center gap-1 text-sm hover:text-black"
            >
              📦 Orders
            </Link>

            {/* User */}

            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-1 text-sm hover:text-black">
                  👤 {user.name.split(' ')[0]}
                </button>

                <div className="absolute right-0 top-full mt-2 w-44 bg-white border rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition">

                  <Link
                    href="/profile"
                    className="block px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    My Profile
                  </Link>

                  <Link
                    href="/orders"
                    className="block px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    My Orders
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="block px-4 py-3 text-sm hover:bg-gray-50 text-indigo-600"
                    >
                      Admin Panel
                    </Link>
                  )}

                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 text-red-500 border-t"
                  >
                    Logout
                  </button>

                </div>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="bg-black text-white px-4 py-2 rounded-full text-sm hover:opacity-80"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* ---------- CATEGORY BAR ---------- */}

        <div className="border-t bg-gray-50 overflow-x-auto">

          <div className="max-w-7xl mx-auto px-4 md:px-6 flex">

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-3 text-sm whitespace-nowrap hover:text-black text-gray-600 transition"
              >
                {link.label}
              </Link>
            ))}

          </div>
        </div>
      </nav>

      <CartDrawer />
    </>
  )
}