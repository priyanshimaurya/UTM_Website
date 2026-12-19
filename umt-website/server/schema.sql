CREATE DATABASE IF NOT EXISTS umt_packaging
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE umt_packaging;

CREATE TABLE IF NOT EXISTS blogs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(190) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(120) NOT NULL DEFAULT 'Packaging Automation',
  published_date VARCHAR(60) NOT NULL DEFAULT 'December 2026',
  read_time VARCHAR(40) NOT NULL DEFAULT '5 min read',
  author VARCHAR(140) NOT NULL DEFAULT 'Usha Machine Tools Engineering Team',
  image VARCHAR(500) NOT NULL DEFAULT '/assets/uns-1200.webp',
  related_machine_id VARCHAR(80) DEFAULT '',
  meta_description TEXT,
  excerpt TEXT,
  highlights_json JSON NOT NULL,
  sections_json JSON NOT NULL,
  cta_box_json JSON DEFAULT NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
