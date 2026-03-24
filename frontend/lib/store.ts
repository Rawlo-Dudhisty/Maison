import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ───────────────────────────────────────────
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  brandName: string;
  price: number;
  mrp: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

// ─── Cart Store ───────────────────────────────────────
interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: string) => void;
  updateQty: (productId: string, size: string, qty: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item) => set((s) => {
        const existing = s.items.find(i => i.productId === item.productId && i.size === item.size);
        if (existing) {
          return { items: s.items.map(i => i.productId === item.productId && i.size === item.size ? { ...i, quantity: i.quantity + 1 } : i) };
        }
        return { items: [...s.items, item] };
      }),
      removeItem: (productId, size) => set(s => ({ items: s.items.filter(i => !(i.productId === productId && i.size === size)) })),
      updateQty: (productId, size, qty) => set(s => ({
        items: qty < 1
          ? s.items.filter(i => !(i.productId === productId && i.size === size))
          : s.items.map(i => i.productId === productId && i.size === size ? { ...i, quantity: qty } : i)
      })),
      clearCart: () => set({ items: [] }),
      toggleCart: () => set(s => ({ isOpen: !s.isOpen })),
      total: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
      count: () => get().items.reduce((s, i) => s + i.quantity, 0),
    }),
    { name: 'maison-cart' }
  )
);

// ─── Wishlist Store ───────────────────────────────────
interface WishlistStore {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => set(s => ({
        ids: s.ids.includes(productId) ? s.ids.filter(id => id !== productId) : [...s.ids, productId]
      })),
      has: (productId) => get().ids.includes(productId),
    }),
    { name: 'maison-wishlist' }
  )
);

// ─── Auth Store ───────────────────────────────────────
interface AuthStore {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: 'maison-auth' }
  )
);
