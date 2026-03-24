-- ============================================
-- MAISON FASHION - PostgreSQL Schema
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector"; -- pgvector for AI embeddings

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  avatar_url TEXT,
  role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  provider VARCHAR(20) DEFAULT 'local',
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Addresses
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  parent_id UUID REFERENCES categories(id),
  image_url TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Brands
CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  logo_url TEXT,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  brand_id UUID REFERENCES brands(id),
  category_id UUID REFERENCES categories(id),
  price DECIMAL(10,2) NOT NULL,
  mrp DECIMAL(10,2) NOT NULL,
  discount_percent INT GENERATED ALWAYS AS (ROUND(((mrp - price) / mrp * 100))) STORED,
  rating DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  stock INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  tag VARCHAR(50),
  images JSONB DEFAULT '[]',
  sizes JSONB DEFAULT '[]',
  colors JSONB DEFAULT '[]',
  metadata JSONB DEFAULT '{}',
  embedding vector(1536),  -- OpenAI embedding for semantic search
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Product Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(255),
  body TEXT,
  is_verified_purchase BOOLEAN DEFAULT false,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Cart
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  size VARCHAR(20),
  color VARCHAR(50),
  quantity INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id, size, color)
);

-- Wishlist
CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  order_number VARCHAR(20) UNIQUE NOT NULL,
  status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled','returned')),
  address_id UUID REFERENCES addresses(id),
  subtotal DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(30),
  payment_status VARCHAR(20) DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Order Items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,
  brand_name VARCHAR(100),
  image_url TEXT,
  size VARCHAR(20),
  color VARCHAR(50),
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL
);

-- AI Chat Sessions
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  session_token VARCHAR(255) UNIQUE NOT NULL,
  context JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- AI Chat Messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) CHECK (role IN ('user','assistant','system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Search History (for AI personalization)
CREATE TABLE search_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  results_count INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_rating ON products(rating DESC);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_cart_user ON cart_items(user_id);
CREATE INDEX idx_wishlist_user ON wishlist_items(user_id);
CREATE INDEX idx_reviews_product ON reviews(product_id);
-- Vector similarity index for AI search
CREATE INDEX idx_products_embedding ON products USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Seed Categories
INSERT INTO categories (name, slug, display_order) VALUES
  ('Women', 'women', 1),
  ('Men', 'men', 2),
  ('Kids', 'kids', 3),
  ('Ethnic', 'ethnic', 4),
  ('Western', 'western', 5),
  ('Sports', 'sports', 6),
  ('Accessories', 'accessories', 7),
  ('Footwear', 'footwear', 8),
  ('Beauty', 'beauty', 9);

-- Seed Brands
INSERT INTO brands (name, slug) VALUES
  ('Zara', 'zara'), ('H&M', 'hm'), ('Mango', 'mango'),
  ('Biba', 'biba'), ("Levi's", 'levis'), ('Nike', 'nike'),
  ('Adidas', 'adidas'), ('Puma', 'puma'), ('Van Heusen', 'van-heusen'),
  ('Raymond', 'raymond'), ('Nalli', 'nalli'), ('Lakme', 'lakme');

-- Seed Products
INSERT INTO products (name, slug, description, price, mrp, stock, tag, images, sizes, colors) VALUES
  ('Floral Wrap Dress', 'floral-wrap-dress', 'Elegant floral wrap dress perfect for any occasion', 1899, 3499, 50, 'Bestseller',
   '["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80"]',
   '["XS","S","M","L","XL"]', '[{"name":"Rose","hex":"#E8B4B8"},{"name":"Sky","hex":"#C8D8E4"}]'),
  ('High-Waist Palazzo Pants', 'high-waist-palazzo', 'Comfortable high-waist palazzo pants for all-day wear', 999, 1799, 80, 'New',
   '["https://images.unsplash.com/photo-1594938298603-c8148c4b4e41?w=600&q=80"]',
   '["S","M","L","XL","XXL"]', '[{"name":"Navy","hex":"#2C3E50"},{"name":"Lavender","hex":"#E8DAEF"}]'),
  ('Embroidered Kurta Set', 'embroidered-kurta-set', 'Beautiful embroidered kurta set for festive occasions', 2499, 4499, 35, 'Bestseller',
   '["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80"]',
   '["S","M","L","XL","XXL"]', '[{"name":"Lilac","hex":"#F0E6FF"},{"name":"Blush","hex":"#FFE4E1"}]'),
  ('Straight Fit Jeans', 'straight-fit-jeans', 'Classic straight fit jeans in premium denim', 2299, 3999, 100, 'Trending',
   '["https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80"]',
   '["28","30","32","34","36"]', '[{"name":"Dark Blue","hex":"#1A5276"},{"name":"Black","hex":"#2C3E50"}]'),
  ('Running Sneakers', 'running-sneakers', 'High-performance running sneakers for daily workouts', 4999, 7999, 60, 'Bestseller',
   '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"]',
   '["6","7","8","9","10","11"]', '[{"name":"White","hex":"#FFFFFF"},{"name":"Black","hex":"#2C3E50"}]'),
  ('Silk Saree with Blouse', 'silk-saree-blouse', 'Premium silk saree with matching blouse piece', 5999, 9999, 20, 'Premium',
   '["https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=600&q=80"]',
   '["Free Size"]', '[{"name":"Red","hex":"#C0392B"},{"name":"Purple","hex":"#8E44AD"}]'),
  ('Yoga Leggings', 'yoga-leggings', 'High-stretch yoga leggings with moisture wicking', 1499, 2499, 90, 'Hot',
   '["https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&q=80"]',
   '["XS","S","M","L","XL"]', '[{"name":"Black","hex":"#2C2C2C"},{"name":"Purple","hex":"#8E44AD"}]'),
  ('Men Blazer', 'mens-blazer', 'Premium men''s blazer for formal occasions', 5499, 8999, 25, 'Premium',
   '["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80"]',
   '["S","M","L","XL","XXL"]', '[{"name":"Charcoal","hex":"#2C2C2C"},{"name":"Navy","hex":"#1A237E"}]'),
  ('Leather Crossbody Bag', 'leather-crossbody-bag', 'Premium leather crossbody bag for everyday use', 1999, 3499, 45, 'Premium',
   '["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"]',
   '["One Size"]', '[{"name":"Brown","hex":"#8B4513"},{"name":"Black","hex":"#2C2C2C"}]'),
  ('Kids Cartoon Hoodie', 'kids-cartoon-hoodie', 'Soft and cozy cartoon hoodie for kids', 799, 1399, 70, 'Cute',
   '["https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=600&q=80"]',
   '["2-3Y","4-5Y","6-7Y","8-9Y"]', '[{"name":"Pink","hex":"#FF6B9D"},{"name":"Teal","hex":"#4ECDC4"}]');
