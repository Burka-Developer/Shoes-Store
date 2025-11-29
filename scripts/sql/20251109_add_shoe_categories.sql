-- Inserts new footwear and related inventory categories if they do not already exist.
INSERT INTO categories (name, is_active)
SELECT 'Slides / Slippers', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Slides / Slippers'));
INSERT INTO categories (name, is_active)
SELECT 'Loafers', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Loafers'));
INSERT INTO categories (name, is_active)
SELECT 'Pumps', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Pumps'));
INSERT INTO categories (name, is_active)
SELECT 'Court Shoes', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Court Shoes'));
INSERT INTO categories (name, is_active)
SELECT 'Ankle Boots', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Ankle Boots'));
INSERT INTO categories (name, is_active)
SELECT 'Sneakers / Jogger', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Sneakers / Jogger'));
INSERT INTO categories (name, is_active)
SELECT 'Gents Shoes', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Gents Shoes'));
INSERT INTO categories (name, is_active)
SELECT 'Imported Heels', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Imported Heels'));
INSERT INTO categories (name, is_active)
SELECT 'Ladies Bags', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Ladies Bags'));
INSERT INTO categories (name, is_active)
SELECT 'Export Leftover', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Export Leftover'));
INSERT INTO categories (name, is_active)
SELECT 'Brands Leftovers', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Brands Leftovers'));
INSERT INTO categories (name, is_active)
SELECT 'Bridal Heels', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Bridal Heels'));
INSERT INTO categories (name, is_active)
SELECT 'Clearance Sales Articles', 1 WHERE NOT EXISTS (SELECT 1 FROM categories WHERE LOWER(name) = LOWER('Clearance Sales Articles'));