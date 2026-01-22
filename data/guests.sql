CREATE DATABASE weddingdb;
USE weddingdb;

CREATE TABLE guests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(100),
  email VARCHAR(100),
  qr_code VARCHAR(255),
  status ENUM('pending','confirmed','declined','manual') DEFAULT 'pending',
  seat_number INT NULL
);
