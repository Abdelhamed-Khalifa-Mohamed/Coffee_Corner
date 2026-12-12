-- Coffee Corner database
-- Locally: create the database "coffee_corner" in phpMyAdmin first, select it, then import this file.
-- On the hosting server: select the database the host gave you, then import this file.
-- (Do not add CREATE DATABASE here: shared hosts do not allow it.)

SET NAMES utf8mb4;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS sizes;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(6,2) NOT NULL,
  category ENUM('coffee','milk','noncoffee') NOT NULL,
  tag VARCHAR(30),
  image VARCHAR(500)
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE sizes (
  name VARCHAR(20) PRIMARY KEY,
  extra DECIMAL(4,2) NOT NULL DEFAULT 0
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  pickup_time VARCHAR(50) NOT NULL,
  note VARCHAR(255),
  payment_method VARCHAR(30) NOT NULL,
  rating TINYINT,
  total DECIMAL(8,2) NOT NULL,
  status ENUM('new','preparing','done') DEFAULT 'new',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(6,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (size) REFERENCES sizes(name)
) DEFAULT CHARSET=utf8mb4;

INSERT INTO sizes (name, extra) VALUES
('Small', 0), ('Medium', 0.50), ('Large', 1.00);

INSERT INTO products (slug, name, description, price, category, tag, image) VALUES
('espresso','Espresso','Double-shot espresso with a rich hazelnut crema.',3.00,'coffee','Classic','https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=80'),
('americano','Americano','Double espresso lengthened with hot water for a clean, smooth cup.',3.50,'coffee','Smooth','https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'),
('macchiato','Macchiato','Espresso marked with a spoonful of silky steamed milk foam.',3.75,'coffee','Bold','https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80'),
('cappuccino','Cappuccino','Double espresso, steamed milk and a deep cap of velvety foam.',4.25,'milk','Popular','https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80'),
('flatwhite','Flat White','Ristretto espresso with glossy microfoam and a balanced finish.',4.50,'milk','Silky','https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80'),
('latte','Caramel Sea-Salt Latte','Double espresso, caramel, steamed milk and a pinch of sea salt.',5.25,'milk','Signature','https://images.unsplash.com/photo-1561882468-9110e03e0f78?auto=format&fit=crop&w=800&q=80'),
('hotchoc','Dark Hot Chocolate','70% dark chocolate melted into steamed milk with sea salt.',4.50,'noncoffee','Comfort','https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80'),
('matcha','Matcha Latte','Ceremonial-grade Japanese matcha with lightly sweetened milk.',5.00,'noncoffee','Fresh','https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80'),
('chai','Spiced Chai Latte','Black tea simmered with cardamom, cinnamon, ginger and clove.',4.75,'noncoffee','Aromatic','https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80');
