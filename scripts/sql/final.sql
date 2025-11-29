-- FINAL SQL: Complete schema + seed data for store-108.cl
-- Safe to run multiple times (uses IF NOT EXISTS and idempotent insert patterns)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Optional (uncomment and edit if you need to create the DB)
-- CREATE DATABASE IF NOT EXISTS `ecommerce_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE `ecommerce_db`;

-- =========================
-- Tables
-- =========================

-- Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  -- Email verification
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  verification_code VARCHAR(12) NULL,
  verification_expires DATETIME NULL,
  -- OAuth linking (Google)
  google_sub VARCHAR(64) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_users_email (email),
  UNIQUE KEY unique_users_phone (phone),
  UNIQUE KEY unique_users_google_sub (google_sub)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  image VARCHAR(255),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Products
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) NULL,
  category_id INT NULL,
  brand VARCHAR(120),
  images JSON NULL,
  in_stock TINYINT(1) NOT NULL DEFAULT 1,
  stock_quantity INT NOT NULL DEFAULT 0,
  badge VARCHAR(60),
  features JSON NULL,
  specifications JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE SET NULL,
  KEY idx_products_category_id (category_id),
  KEY idx_products_in_stock (in_stock),
  KEY idx_products_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(60) NOT NULL,
  description VARCHAR(255),
  type ENUM('percentage','fixed') NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) NULL,
  max_discount DECIMAL(10,2) NULL,
  usage_limit INT NULL,
  usage_count INT NOT NULL DEFAULT 0,
  expires_at DATETIME NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_coupons_code (code),
  KEY idx_coupons_is_active (is_active),
  KEY idx_coupons_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status ENUM('pending','processing','shipped','delivered','cancelled','failed') NOT NULL DEFAULT 'pending',
  total DECIMAL(10,2) NOT NULL,
  shipping JSON NOT NULL,
  payment_method VARCHAR(120) NOT NULL,
  payment_status ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  coupon_code VARCHAR(60) NULL,
  discount DECIMAL(10,2) NULL,
  tracking VARCHAR(120) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id),
  KEY idx_orders_user_id (user_id),
  KEY idx_orders_status (status),
  KEY idx_orders_payment_status (payment_status),
  KEY idx_orders_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  image VARCHAR(255) NULL,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE SET NULL,
  KEY idx_order_items_order_id (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  provider VARCHAR(60) NOT NULL,
  transaction_reference VARCHAR(120) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(8) NOT NULL,
  status ENUM('initiated','authorized','captured','failed','refunded') NOT NULL DEFAULT 'initiated',
  customer_email VARCHAR(190),
  customer_phone VARCHAR(30),
  raw_response JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_transaction_reference (transaction_reference),
  CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE,
  KEY idx_payments_order_id (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- =========================
-- Seed Data (idempotent)
-- =========================

-- Demo Admin/User (bcrypt hashes)
-- admin@demo.local => ChangeMe123!
-- user@demo.local  => password123
INSERT INTO users (name, email, phone, password_hash, role, is_verified)
SELECT 'Demo Admin', 'admin@demo.local', '+966500000001', '$2b$10$abGbgeN5A/2Um4TMKfN6FeVEXwVzgqIRywAnRVui/PUiCcfSLy.DO', 'admin', 1
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@demo.local');

INSERT INTO users (name, email, phone, password_hash, role, is_verified)
SELECT 'Demo User', 'user@demo.local', '+966500000002', '$2b$10$xnyYwK/QOEq1pge3/BuWe.L5ivuzJDCwN5jURTM7JIdZcCfKqIEKa', 'user', 1
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'user@demo.local');

-- Categories
INSERT INTO categories (name, description, image)
SELECT 'Accessories', 'Designer bags, scarves, perfumes and accessories.', '/products/item5.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Accessories');

INSERT INTO categories (name, description, image)
SELECT 'Gym Wear', 'Performance activewear for training and comfort.', '/products/item4.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Gym Wear');

INSERT INTO categories (name, description, image)
SELECT 'Hoodies', 'Cozy hoodies for everyday layering.', '/products/item3.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Hoodies');

INSERT INTO categories (name, description, image)
SELECT 'Wedding Clothes', 'Elegant wedding and occasion outfits.', '/products/item8.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Wedding Clothes');

INSERT INTO categories (name, description, image)
SELECT 'Abayas', 'Modern silhouettes and luxury fabrics.', '/products/item1.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Abayas');

-- Footwear + related
INSERT INTO categories (name, description, image)
SELECT 'Slides / Slippers', 'Casual comfort-first slides and slippers.', '/products/item6.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Slides / Slippers');

INSERT INTO categories (name, description, image)
SELECT 'Loafers', 'Timeless loafers for work and weekend.', '/products/item7.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Loafers');

INSERT INTO categories (name, description, image)
SELECT 'Pumps', 'Classic pumps to elevate any outfit.', '/products/item2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Pumps');

INSERT INTO categories (name, description, image)
SELECT 'Court Shoes', 'Structured court shoes with refined lines.', '/products/item2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Court Shoes');

INSERT INTO categories (name, description, image)
SELECT 'Ankle Boots', 'Season-ready ankle boots for any look.', '/products/item3.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Ankle Boots');

INSERT INTO categories (name, description, image)
SELECT 'Sneakers / Jogger', 'Performance and lifestyle sneakers.', '/products/item4.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Sneakers / Jogger');

INSERT INTO categories (name, description, image)
SELECT 'Gents Shoes', "Men's formal and casual footwear.", '/products/item7.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Gents Shoes');

INSERT INTO categories (name, description, image)
SELECT 'Imported Heels', 'Premium imported heels selection.', '/products/item6.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Imported Heels');

INSERT INTO categories (name, description, image)
SELECT 'Ladies Bags', 'Curated handbag essentials.', '/products/item5.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Ladies Bags');

INSERT INTO categories (name, description, image)
SELECT 'Export Leftover', 'Bargains from export leftover stock.', '/products/item8.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Export Leftover');

INSERT INTO categories (name, description, image)
SELECT 'Brands Leftovers', 'Clearance items from top brands.', '/products/item8.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Brands Leftovers');

INSERT INTO categories (name, description, image)
SELECT 'Bridal Heels', 'Elegant heels for your big day.', '/products/item2.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Bridal Heels');

INSERT INTO categories (name, description, image)
SELECT 'Clearance Sales Articles', 'Last-chance items at deep discounts.', '/products/item8.jpg'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name='Clearance Sales Articles');

-- Products (subset) matching site content
INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Embroidered Abaya Deluxe', 'Premium crepe abaya with subtle hand embroidery and lightweight drape.', 249.00, 289.00,
  (SELECT id FROM categories WHERE name='Abayas'), 'Nasma', JSON_ARRAY('/products/item1.jpg'), 1, 30, 'Best Seller',
  JSON_ARRAY('Hand embroidery','Breathable crepe','Inclusive sizing'), JSON_OBJECT('material','Crepe','fit','Relaxed'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Embroidered Abaya Deluxe');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Performance Gym Set', 'Moisture-wicking 2‑piece gym wear set engineered for stretch and support.', 129.00, 149.00,
  (SELECT id FROM categories WHERE name='Gym Wear'), 'FlexFit', JSON_ARRAY('/products/item4.jpg'), 1, 55, 'New',
  JSON_ARRAY('4-way stretch','Quick dry','Flat seams'), JSON_OBJECT('material','Poly-Spandex','pieces','2'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Performance Gym Set');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Comfort Slide', 'Soft-foam slide for daily wear.', 24.99, 29.99,
  (SELECT id FROM categories WHERE name='Slides / Slippers'), 'EaseWalk', JSON_ARRAY('/products/shoe1.jpg','/products/shoe2.jpg','/products/item6.jpg'), 1, 100, 'Popular',
  JSON_ARRAY('Foam footbed','Water-friendly'), JSON_OBJECT('color','Black','material','EVA'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Comfort Slide');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Leather Loafer', 'Genuine leather penny loafer.', 89.00, 109.00,
  (SELECT id FROM categories WHERE name='Loafers'), 'UrbanGent', JSON_ARRAY('/products/shoe2.jpg','/products/shoe4.jpg','/products/item7.jpg'), 1, 35, 'Best Seller',
  JSON_ARRAY('Leather upper','Cushioned insole','Slip-on design'), JSON_OBJECT('color','Brown','material','Leather'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Leather Loafer');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Pointed Pump 85mm', 'Classic pointed toe pump.', 119.00, 149.00,
  (SELECT id FROM categories WHERE name='Pumps'), 'Belle', JSON_ARRAY('/products/shoe3.jpg','/products/item2.jpg'), 1, 22, 'New',
  JSON_ARRAY('Leather upper','8.5cm heel','Padded insole'), JSON_OBJECT('color','Beige','heelHeight','85mm'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Pointed Pump 85mm');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Court Shoe Block Heel', 'Structured court shoe with block heel.', 99.00, 129.00,
  (SELECT id FROM categories WHERE name='Court Shoes'), 'ClassicLine', JSON_ARRAY('/products/shoe4.jpg','/products/shoe3.jpg'), 1, 20, 'Limited',
  JSON_ARRAY('Block heel','Grip sole','Breathable lining'), JSON_OBJECT('color','Navy','heelType','Block'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Court Shoe Block Heel');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Suede Ankle Boot', 'Mid-heel suede boot.', 139.00, NULL,
  (SELECT id FROM categories WHERE name='Ankle Boots'), 'NorthWalk', JSON_ARRAY('/products/shoe5.jpg','/products/shoe6.jpg','/products/item3.jpg'), 1, 15, 'Featured',
  JSON_ARRAY('Side zip','Rubber sole','Water-resistant coating'), JSON_OBJECT('color','Charcoal','material','Suede'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Suede Ankle Boot');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Runner Sneaker', 'Cushioned daily runner.', 79.99, 99.99,
  (SELECT id FROM categories WHERE name='Sneakers / Jogger'), 'RunTec', JSON_ARRAY('/products/shoe6.jpg','/products/shoe1.jpg','/products/item4.jpg'), 1, 60, 'Hot',
  JSON_ARRAY('EVA midsole','Breathable mesh','Reflective details'), JSON_OBJECT('color','White','material','Mesh'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Runner Sneaker');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Derby Dress Shoe', 'Classic derby for gents.', 129.00, 159.00,
  (SELECT id FROM categories WHERE name='Gents Shoes'), 'UrbanGent', JSON_ARRAY('/products/shoe4.jpg','/products/shoe2.jpg','/products/item7.jpg'), 1, 18, 'Classic',
  JSON_ARRAY('Leather upper','Waxed laces','Stacked heel'), JSON_OBJECT('color','Black','material','Leather'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Derby Dress Shoe');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Italian Imported Heel', 'Premium imported stiletto.', 199.00, 249.00,
  (SELECT id FROM categories WHERE name='Imported Heels'), 'Prima', JSON_ARRAY('/products/shoe3.jpg','/products/item2.jpg','/products/shoe5.jpg'), 1, 10, 'Premium',
  JSON_ARRAY('Leather lining','Stiletto','Hand-finished'), JSON_OBJECT('color','Red','origin','Italy'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Italian Imported Heel');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Bridal Crystal Heel', 'Embellished bridal heel.', 159.00, 189.00,
  (SELECT id FROM categories WHERE name='Bridal Heels'), 'Belle', JSON_ARRAY('/products/item2.jpg','/products/shoe3.jpg','/products/shoe6.jpg'), 1, 12, 'Bridal',
  JSON_ARRAY('Crystal strap','Cushion footbed','Pearl accents'), JSON_OBJECT('color','Ivory','embellishment','Crystal'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Bridal Crystal Heel');

-- Bags & clearance
INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Handbag Mini Tote', 'Compact ladies bag.', 69.00, 89.00,
  (SELECT id FROM categories WHERE name='Ladies Bags'), 'Carry', JSON_ARRAY('/products/item5.jpg','/products/item9.jpg'), 1, 40, 'New',
  JSON_ARRAY('Vegan leather','Detachable strap'), JSON_OBJECT('color','Tan'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Handbag Mini Tote');

INSERT INTO products (name, description, price, original_price, category_id, brand, images, in_stock, stock_quantity, badge, features, specifications, updated_at)
SELECT 'Clearance Jogger', 'End-of-line jogger sneaker.', 49.00, 89.00,
  (SELECT id FROM categories WHERE name='Clearance Sales Articles'), 'RunTec', JSON_ARRAY('/products/item4.jpg','/products/shoe6.jpg'), 1, 25, 'Clearance',
  JSON_ARRAY('Cushion midsole','Final Season'), JSON_OBJECT('color','Grey'), NOW()
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name='Clearance Jogger');

-- Coupons
INSERT INTO coupons (code, description, type, value, min_order_amount, is_active)
SELECT 'WELCOME10', '10% off first order', 'percentage', 10, NULL, 1
WHERE NOT EXISTS (SELECT 1 FROM coupons WHERE code='WELCOME10');

INSERT INTO coupons (code, description, type, value, min_order_amount, is_active)
SELECT 'FLAT50', 'Flat $50 off over $500', 'fixed', 50, 500, 1
WHERE NOT EXISTS (SELECT 1 FROM coupons WHERE code='FLAT50');

-- =========================
-- Optional: Create application user + grants (run with admin privileges)
-- =========================
-- NOTE: Only run if you have rights; edit password & DB name as needed.
-- CREATE USER 'ecommerce_user'@'%' IDENTIFIED BY 'StrongPass@123';
-- GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'ecommerce_user'@'%';
-- FLUSH PRIVILEGES;
-- If your host requires specific IP only (replace with your app server IP):
-- CREATE USER 'ecommerce_user'@'139.135.60.188' IDENTIFIED BY 'StrongPass@123';
-- GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'ecommerce_user'@'139.135.60.188';
-- FLUSH PRIVILEGES;

-- Done
