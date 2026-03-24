import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const AI_URL  = process.env.NEXT_PUBLIC_AI_URL  || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

export const aiApi = axios.create({
  baseURL: AI_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT automatically
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const auth = localStorage.getItem('maison-auth');
    if (auth) {
      const { state } = JSON.parse(auth);
      if (state?.accessToken) config.headers.Authorization = `Bearer ${state.accessToken}`;
    }
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const auth = localStorage.getItem('maison-auth');
        if (auth) {
          const { state } = JSON.parse(auth);
          const res = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: state.refreshToken });
          const { accessToken } = res.data;
          const parsed = JSON.parse(auth);
          parsed.state.accessToken = accessToken;
          localStorage.setItem('maison-auth', JSON.stringify(parsed));
          original.headers.Authorization = `Bearer ${accessToken}`;
          return api(original);
        }
      } catch (_) { /* logout */ }
    }
    return Promise.reject(err);
  }
);

// ─── API helpers ──────────────────────────────────────
export const productsApi = {
  list:       (params?: any)  => api.get('/products', { params }),
  get:        (slug: string)  => api.get(`/products/${slug}`),
  categories: ()              => api.get('/products/categories'),
  brands:     ()              => api.get('/products/brands'),
};

export const cartApi = {
  get:    ()               => api.get('/cart'),
  add:    (data: any)      => api.post('/cart', data),
  update: (id: string, qty: number) => api.patch(`/cart/${id}`, { quantity: qty }),
  remove: (id: string)     => api.delete(`/cart/${id}`),
  clear:  ()               => api.delete('/cart'),
};

export const wishlistApi = {
  get:    ()               => api.get('/wishlist'),
  add:    (id: string)     => api.post(`/wishlist/${id}`),
  remove: (id: string)     => api.delete(`/wishlist/${id}`),
};

export const ordersApi = {
  list:   ()               => api.get('/orders'),
  get:    (id: string)     => api.get(`/orders/${id}`),
  place:  (data: any)      => api.post('/orders', data),
  cancel: (id: string)     => api.patch(`/orders/${id}/cancel`),
};

export const authApi = {
  login:    (data: any)    => api.post('/auth/login', data),
  register: (data: any)    => api.post('/auth/register', data),
  me:       ()             => api.get('/auth/me'),
};

export const aiChatApi = {
  chat:   (data: any)      => aiApi.post('/ai/chat/', data),
  stream: (data: any)      => aiApi.post('/ai/chat/stream', data),
};

export const aiSearchApi = {
  semantic: (data: any)    => aiApi.post('/ai/search/semantic', data),
  keyword:  (data: any)    => aiApi.post('/ai/search/keyword', data),
};

export const aiStylistApi = {
  advice:     (data: any)  => aiApi.post('/ai/stylist/advice', data),
  trends:     (data: any)  => aiApi.post('/ai/stylist/trends', data),
  colorMatch: (data: any)  => aiApi.post('/ai/stylist/color-match', data),
  sizeGuide:  (data: any)  => aiApi.post('/ai/stylist/size-guide', data),
};

export const aiRecsApi = {
  get:    (data: any)      => aiApi.post('/ai/recommendations/', data),
  outfit: (data: any)      => aiApi.post('/ai/recommendations/outfit', data),
};
