-- FASHIONVERSE Database Schema & Sample Starter Data
-- Compatible with MySQL 5.7+ / MariaDB 10.4+ (XAMPP)

CREATE DATABASE IF NOT EXISTS `fashionverse_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `fashionverse_db`;

-- 1. Designer Profile (Deepanshi - No invented bio/photo/contact/awards)
CREATE TABLE IF NOT EXISTS `designer_profile` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL DEFAULT 'Deepanshi',
  `profession` VARCHAR(150) NOT NULL DEFAULT 'Fashion Designing Student',
  `institution` VARCHAR(200) NOT NULL DEFAULT 'Government Polytechnic Bansdeeh Ballia',
  `batch` VARCHAR(40) NOT NULL DEFAULT '2024–2027',
  `platform_name` VARCHAR(80) NOT NULL DEFAULT 'The Fashion Desk',
  `tagline` VARCHAR(150) NOT NULL DEFAULT 'Design Beyond Imagination',
  `bio` TEXT NULL,
  `email` VARCHAR(160) NULL,
  `phone` VARCHAR(60) NULL,
  `location` VARCHAR(160) NULL,
  `specialization` VARCHAR(160) NULL,
  `avatar_path` VARCHAR(255) NULL,
  `awards` TEXT NULL,
  `passcode_hash` VARCHAR(255) NULL,
  `preferences_json` TEXT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Collections
CREATE TABLE IF NOT EXISTS `collections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(160) NOT NULL,
  `season` VARCHAR(80) NOT NULL DEFAULT 'Autumn / Winter',
  `year` VARCHAR(16) NOT NULL DEFAULT '2026',
  `category` VARCHAR(80) NOT NULL DEFAULT 'Ethnic',
  `status` ENUM('Concept','In Design','Sampling','Completed','Archived') NOT NULL DEFAULT 'Concept',
  `description` TEXT NULL,
  `moodboard_notes` TEXT NULL,
  `cover_image` VARCHAR(255) NULL,
  `history_json` LONGTEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tasks & Deadlines
CREATE TABLE IF NOT EXISTS `tasks_deadlines` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `task_type` ENUM('task','deadline') NOT NULL DEFAULT 'task',
  `module` VARCHAR(80) NOT NULL DEFAULT 'General',
  `due_date` DATE NULL,
  `priority` ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
  `status` ENUM('Pending','In Progress','Completed') NOT NULL DEFAULT 'Pending',
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Activity Log
CREATE TABLE IF NOT EXISTS `activity_log` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `module` VARCHAR(80) NOT NULL,
  `action_type` VARCHAR(40) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `details` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Trend Research Boards & Items
CREATE TABLE IF NOT EXISTS `trend_boards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(160) NOT NULL,
  `category` ENUM('Bridal','Ethnic','Western','Casual','Formal','Streetwear') NOT NULL DEFAULT 'Ethnic',
  `season` VARCHAR(80) NOT NULL DEFAULT 'Festive 2026',
  `project_name` VARCHAR(160) NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `trend_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `board_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `source_note` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `color_notes` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_trend_items_board` FOREIGN KEY (`board_id`) REFERENCES `trend_boards`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Fashion Illustrations (Canvas Studio)
CREATE TABLE IF NOT EXISTS `illustrations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `collection_id` INT UNSIGNED NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Ethnic',
  `croquis_type` VARCHAR(60) NOT NULL DEFAULT 'female-front',
  `canvas_bg` VARCHAR(40) NOT NULL DEFAULT 'ivory',
  `canvas_json` LONGTEXT NULL,
  `thumbnail_path` VARCHAR(255) NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Fabric & Textile Library
CREATE TABLE IF NOT EXISTS `fabrics` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(140) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Silk',
  `composition` VARCHAR(180) NOT NULL DEFAULT '100% Natural Fibre',
  `width_cm` DECIMAL(6,2) NOT NULL DEFAULT 112.00,
  `gsm_weight` INT NOT NULL DEFAULT 120,
  `supplier_name` VARCHAR(160) NULL,
  `supplier_contact` VARCHAR(160) NULL,
  `price_per_meter` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `stock_meters` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `color_family` VARCHAR(80) NULL,
  `swatch_hex` VARCHAR(16) NOT NULL DEFAULT '#E8DCC8',
  `image_path` VARCHAR(255) NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Garment Design Studio
CREATE TABLE IF NOT EXISTS `garment_designs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `style_code` VARCHAR(60) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Kurti',
  `collection_id` INT UNSIGNED NULL,
  `status` ENUM('Draft','In Review','Finalized') NOT NULL DEFAULT 'Draft',
  `fabric_id` INT UNSIGNED NULL,
  `primary_color` VARCHAR(16) NOT NULL DEFAULT '#B8868A',
  `secondary_color` VARCHAR(16) NOT NULL DEFAULT '#B69158',
  `accent_color` VARCHAR(16) NOT NULL DEFAULT '#1E1D1B',
  `pattern_key` VARCHAR(60) NOT NULL DEFAULT 'none',
  `config_json` LONGTEXT NOT NULL,
  `design_notes` TEXT NULL,
  `version_number` INT NOT NULL DEFAULT 1,
  `version_history_json` LONGTEXT NULL,
  `thumbnail_svg` LONGTEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Colour Palettes & Pattern Studio
CREATE TABLE IF NOT EXISTS `color_palettes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(140) NOT NULL,
  `season` VARCHAR(80) NOT NULL DEFAULT 'Festive 2026',
  `harmony_type` VARCHAR(60) NOT NULL DEFAULT 'Custom',
  `colors_json` TEXT NOT NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `patterns` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(140) NOT NULL,
  `category` ENUM('Floral','Geometric','Traditional Indian','Custom') NOT NULL DEFAULT 'Traditional Indian',
  `svg_markup` LONGTEXT NULL,
  `image_path` VARCHAR(255) NULL,
  `default_scale` DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Measurements
CREATE TABLE IF NOT EXISTS `measurements` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `profile_name` VARCHAR(140) NOT NULL,
  `size_label` VARCHAR(24) NOT NULL DEFAULT 'M',
  `unit` ENUM('cm','in') NOT NULL DEFAULT 'in',
  `bust` DECIMAL(6,2) NOT NULL DEFAULT 36.00,
  `waist` DECIMAL(6,2) NOT NULL DEFAULT 29.00,
  `hip` DECIMAL(6,2) NOT NULL DEFAULT 39.00,
  `shoulder` DECIMAL(6,2) NOT NULL DEFAULT 14.50,
  `sleeve_length` DECIMAL(6,2) NOT NULL DEFAULT 18.00,
  `garment_length` DECIMAL(6,2) NOT NULL DEFAULT 42.00,
  `neck` DECIMAL(6,2) NOT NULL DEFAULT 14.00,
  `custom_fields_json` TEXT NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Pattern Making Records
CREATE TABLE IF NOT EXISTS `patterns_making` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(160) NOT NULL,
  `garment_category` VARCHAR(80) NOT NULL DEFAULT 'Kurti',
  `measurement_id` INT UNSIGNED NULL,
  `template_name` VARCHAR(120) NOT NULL DEFAULT 'Basic Bodice & Sleeve Sloper',
  `seam_allowance_cm` DECIMAL(5,2) NOT NULL DEFAULT 1.50,
  `pieces_json` LONGTEXT NOT NULL,
  `grading_json` LONGTEXT NULL,
  `revisions_json` LONGTEXT NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Technical Packs
CREATE TABLE IF NOT EXISTS `tech_packs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `style_number` VARCHAR(60) NOT NULL,
  `garment_name` VARCHAR(180) NOT NULL,
  `garment_design_id` INT UNSIGNED NULL,
  `collection_id` INT UNSIGNED NULL,
  `season` VARCHAR(80) NOT NULL DEFAULT 'Festive 2026',
  `fabric_details` TEXT NULL,
  `color_details` TEXT NULL,
  `measurement_id` INT UNSIGNED NULL,
  `construction_notes` TEXT NULL,
  `stitching_details` TEXT NULL,
  `trims_json` TEXT NULL,
  `bom_json` LONGTEXT NULL,
  `size_specs_json` LONGTEXT NULL,
  `front_image` LONGTEXT NULL,
  `back_image` LONGTEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Costing & Budget
CREATE TABLE IF NOT EXISTS `costing_sheets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `style_number` VARCHAR(60) NULL,
  `fabric_meters` DECIMAL(8,2) NOT NULL DEFAULT 3.00,
  `fabric_rate` DECIMAL(10,2) NOT NULL DEFAULT 450.00,
  `fabric_cost` DECIMAL(10,2) NOT NULL DEFAULT 1350.00,
  `stitching_cost` DECIMAL(10,2) NOT NULL DEFAULT 600.00,
  `embroidery_cost` DECIMAL(10,2) NOT NULL DEFAULT 400.00,
  `labour_cost` DECIMAL(10,2) NOT NULL DEFAULT 300.00,
  `accessories_cost` DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  `packaging_cost` DECIMAL(10,2) NOT NULL DEFAULT 100.00,
  `overhead_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_cost` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  `selling_price` DECIMAL(10,2) NOT NULL DEFAULT 4500.00,
  `profit_amount` DECIMAL(10,2) NOT NULL DEFAULT 1500.00,
  `margin_percent` DECIMAL(6,2) NOT NULL DEFAULT 33.33,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Sampling & Production
CREATE TABLE IF NOT EXISTS `samples_production` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `style_number` VARCHAR(60) NULL,
  `sample_stage` ENUM('Proto','Fit','PP Sample','Size Set','Production') NOT NULL DEFAULT 'Proto',
  `dev_status` VARCHAR(80) NOT NULL DEFAULT 'Pattern Ready',
  `approval_status` ENUM('Pending','Revision Needed','Approved') NOT NULL DEFAULT 'Pending',
  `quantity` INT NOT NULL DEFAULT 1,
  `tailor_name` VARCHAR(140) NULL,
  `tailor_contact` VARCHAR(120) NULL,
  `fitting_feedback` TEXT NULL,
  `revision_notes` TEXT NULL,
  `qc_checklist_json` TEXT NULL,
  `progress_percent` INT NOT NULL DEFAULT 25,
  `due_date` DATE NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Clients & Orders
CREATE TABLE IF NOT EXISTS `clients` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(60) NULL,
  `email` VARCHAR(160) NULL,
  `address` TEXT NULL,
  `measurement_id` INT UNSIGNED NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `client_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(60) NOT NULL,
  `client_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `custom_request` TEXT NULL,
  `order_status` ENUM('Inquiry','Design Confirmed','In Sampling','In Stitching','Fitting','Ready','Delivered') NOT NULL DEFAULT 'Design Confirmed',
  `delivery_date` DATE NULL,
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `advance_paid` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `balance_due` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `payment_status` ENUM('Unpaid','Partial','Paid') NOT NULL DEFAULT 'Unpaid',
  `payment_history_json` TEXT NULL,
  `notes` TEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_orders_client` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Portfolio & Lookbooks
CREATE TABLE IF NOT EXISTS `lookbooks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `season` VARCHAR(80) NOT NULL DEFAULT '2026 Academic Portfolio',
  `subtitle` VARCHAR(200) NULL,
  `intro_notes` TEXT NULL,
  `include_profile` TINYINT(1) NOT NULL DEFAULT 1,
  `pages_json` LONGTEXT NOT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Jewellery Design Studio
CREATE TABLE IF NOT EXISTS `jewellery_designs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `style_code` VARCHAR(60) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Necklace',
  `body_part` VARCHAR(60) NOT NULL DEFAULT 'Neck',
  `collection_id` INT UNSIGNED NULL,
  `status` ENUM('Draft','In Review','Finalized') NOT NULL DEFAULT 'Draft',
  `metal_finish` VARCHAR(60) NOT NULL DEFAULT '22K Yellow Gold',
  `metal_color` VARCHAR(16) NOT NULL DEFAULT '#D4AF72',
  `gem_color` VARCHAR(16) NOT NULL DEFAULT '#9E2438',
  `accent_color` VARCHAR(16) NOT NULL DEFAULT '#FBF8F3',
  `config_json` LONGTEXT NOT NULL,
  `weight_grams` DECIMAL(8,2) NOT NULL DEFAULT 25.00,
  `estimated_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `design_notes` TEXT NULL,
  `version_number` INT NOT NULL DEFAULT 1,
  `version_history_json` LONGTEXT NULL,
  `thumbnail_svg` LONGTEXT NULL,
  `is_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- SEED INITIAL DATA (Clearly labeled sample data where applicable)
-- ==========================================================

INSERT INTO `designer_profile` (`id`, `full_name`, `profession`, `institution`, `batch`, `platform_name`, `tagline`, `bio`, `email`, `phone`, `location`, `specialization`, `avatar_path`, `awards`, `passcode_hash`, `preferences_json`)
VALUES (1, 'Deepanshi', 'Fashion Designing Student', 'Government Polytechnic Bansdeeh Ballia', '2024–2027', 'The Fashion Desk', 'Design Beyond Imagination', '', '', '', '', '', '', '', '$2y$10$b/XgplUi2ge0xhOzF1cYkuuL499SwN9jVli7ped3q4cxOvNWs7OGG', '{"unit":"in","currency":"INR"}')
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `collections` (`id`, `title`, `season`, `year`, `category`, `status`, `description`, `moodboard_notes`, `is_sample`) VALUES
(1, 'Bridal Collection (Sample)', 'Winter Bridal', '2026', 'Bridal', 'In Design', 'Sample bridal couture capsule exploring traditional zardozi silhouettes and modern draped dupattas.', 'Warm crimson, antique champagne gold, ivory raw silk.', 1),
(2, 'Summer Collection (Sample)', 'Spring / Summer', '2026', 'Western', 'Concept', 'Sample breathable resort wear focusing on handloom cotton, linen tailoring, and soft ivory tones.', 'Sun-washed ivory, sage linen, relaxed A-line cuts.', 1),
(3, 'Festive Collection (Sample)', 'Festive', '2026', 'Ethnic', 'Sampling', 'Sample festive ethnic capsule pairing organza overlays with scalloped gota patti borders.', 'Muted rose, champagne tissue, delicate floral motifs.', 1),
(4, 'Indo-Western Collection (Sample)', 'Autumn', '2026', 'Indo-Western', 'Concept', 'Sample fusion silhouettes combining structured jackets with draped saree skirts and dhoti trousers.', 'Charcoal, ivory crepe, geometric bandhani accents.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `fabrics` (`id`, `name`, `category`, `composition`, `width_cm`, `gsm_weight`, `supplier_name`, `price_per_meter`, `stock_meters`, `color_family`, `swatch_hex`, `notes`, `is_sample`) VALUES
(1, 'Combed Handloom Cotton (Sample)', 'Cotton', '100% Cotton', 112.00, 145, 'Sample Handloom House', 220.00, 24.50, 'Ivory', '#F4EFE6', 'Breathable plain weave suitable for kurtis, summer dresses, and shirtings.', 1),
(2, 'Mulberry Raw Silk (Sample)', 'Silk', '100% Mulberry Silk', 110.00, 160, 'Sample Banaras Looms', 1150.00, 14.00, 'Champagne', '#E5D3B3', 'Structured natural lustre ideal for bridal blouses, lehengas, and jackets.', 1),
(3, 'Pure Georgette (Sample)', 'Georgette', '100% Viscose Georgette', 112.00, 95, 'Sample Surat Textiles', 380.00, 18.00, 'Muted Rose', '#C99AA0', 'Fluid crepe drape with gentle crinkle texture for sarees and flared gowns.', 1),
(4, 'Silk Chiffon (Sample)', 'Chiffon', '100% Silk Chiffon', 112.00, 55, 'Sample Heritage Silks', 540.00, 12.00, 'Blush Ivory', '#F3E3DE', 'Sheer lightweight drape suitable for dupattas, scarves, and layered sleeves.', 1),
(5, 'Micro Plush Velvet (Sample)', 'Velvet', '82% Viscose / 18% Silk', 137.00, 290, 'Sample Royal Weaves', 920.00, 8.50, 'Deep Charcoal', '#2B2827', 'Rich pile texture for winter bridal shawls, structured blouses, and evening wear.', 1),
(6, 'Indigo Twill Denim (Sample)', 'Denim', '98% Cotton / 2% Elastane', 150.00, 340, 'Sample Ahmedabad Mills', 340.00, 16.00, 'Indigo Slate', '#3E5168', 'Mid-heavy twill suitable for jeans, utility jackets, and structured skirts.', 1),
(7, 'Belgian Flax Linen (Sample)', 'Linen', '100% Linen', 140.00, 175, 'Sample Eco Loom', 680.00, 11.00, 'Oatmeal', '#DDD2BF', 'Crisp slub texture ideal for summer suiting, shirts, and tailored kurtas.', 1),
(8, 'Duchess Satin (Sample)', 'Satin', '100% Polyester Satin', 148.00, 210, 'Sample Atelier Silks', 460.00, 15.00, 'Pearl Ivory', '#EFEAE0', 'High-sheen structured drape for evening gowns, corsets, and linings.', 1),
(9, 'Kora Silk Organza (Sample)', 'Organza', '100% Silk Organza', 112.00, 48, 'Sample Banaras Looms', 620.00, 10.00, 'Champagne Mist', '#EAE0CE', 'Crisp translucent body ideal for structured ruffles, sarees, and overlays.', 1),
(10, 'Merino Suiting Wool (Sample)', 'Wool', '100% Virgin Wool', 150.00, 260, 'Sample Ludhiana Worsted', 1280.00, 6.00, 'Espresso Charcoal', '#3D3834', 'Fine worsted finish for winter jackets, structured trousers, and capes.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `color_palettes` (`id`, `name`, `season`, `harmony_type`, `colors_json`, `notes`, `is_sample`) VALUES
(1, 'Atelier Ivory & Rose (Sample)', 'Festive 2026', 'Analogous', '["#FAF7F2","#E8DCC8","#B8868A","#B69158","#1E1D1B"]', 'Signature editorial studio palette balancing warm ivory with antique gold and muted rose.', 1),
(2, 'Banaras Heritage (Sample)', 'Winter Bridal', 'Triadic', '["#7A232B","#D4AF72","#F5EAD6","#2C3E38","#3A2424"]', 'Traditional bridal silk palette inspired by zari borders and deep maroon brocades.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `patterns` (`id`, `name`, `category`, `default_scale`, `notes`, `is_sample`) VALUES
(1, 'Paisley Buti (Sample)', 'Traditional Indian', 1.00, 'Classic curved mango motif suitable for ethnic borders and yoke prints.', 1),
(2, 'Lotus Mandala Repeat (Sample)', 'Traditional Indian', 1.00, 'Symmetrical lotus petal tile for festive organza and dupatta placement.', 1),
(3, 'Editorial Windowpane Check (Sample)', 'Geometric', 1.00, 'Minimal tailoring grid for suiting wool, linen shirts, and jackets.', 1),
(4, 'Botanical Rose Vine (Sample)', 'Floral', 1.00, 'Delicate line-art floral repeat for summer dresses and chiffon sarees.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `measurements` (`id`, `profile_name`, `size_label`, `unit`, `bust`, `waist`, `hip`, `shoulder`, `sleeve_length`, `garment_length`, `neck`, `custom_fields_json`, `notes`, `is_sample`) VALUES
(1, 'Standard Size XS (Sample)', 'XS', 'in', 32.00, 25.00, 35.00, 13.50, 17.00, 40.00, 13.00, '[{"label":"Armhole","value":"15.0"}]', 'Standard reference body chart XS.', 1),
(2, 'Standard Size S (Sample)', 'S', 'in', 34.00, 27.00, 37.00, 14.00, 17.50, 41.00, 13.50, '[{"label":"Armhole","value":"15.5"}]', 'Standard reference body chart S.', 1),
(3, 'Standard Size M (Sample)', 'M', 'in', 36.00, 29.00, 39.00, 14.50, 18.00, 42.00, 14.00, '[{"label":"Armhole","value":"16.5"}]', 'Standard reference body chart M.', 1),
(4, 'Standard Size L (Sample)', 'L', 'in', 38.50, 31.50, 41.50, 15.00, 18.50, 43.00, 14.50, '[{"label":"Armhole","value":"17.5"}]', 'Standard reference body chart L.', 1),
(5, 'Standard Size XL (Sample)', 'XL', 'in', 41.00, 34.00, 44.00, 15.50, 19.00, 44.00, 15.00, '[{"label":"Armhole","value":"18.5"}]', 'Standard reference body chart XL.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `trend_boards` (`id`, `title`, `category`, `season`, `project_name`, `notes`, `is_sample`) VALUES
(1, 'Zari & Organza Layering (Sample)', 'Bridal', 'Winter Bridal 2026', 'Bridal Collection (Sample)', 'Reference study on lightweight organza overlays over raw silk bases.', 1),
(2, 'Handloom Tailoring Studies (Sample)', 'Western', 'Spring / Summer 2026', 'Summer Collection (Sample)', 'Minimalist structured collars and breathable summer drapes.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `tasks_deadlines` (`id`, `title`, `task_type`, `module`, `due_date`, `priority`, `status`, `notes`, `is_sample`) VALUES
(1, 'Complete Festive Kurti flat sketch & colourways (Sample)', 'task', 'Garment Design Studio', DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'High', 'Pending', 'Test both muted rose and ivory silk variations.', 1),
(2, 'Prepare Tech Pack BOM for Summer Linen Shirt (Sample)', 'deadline', 'Technical Pack Generator', DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'High', 'In Progress', 'Verify button counts and seam allowance specs.', 1),
(3, 'Record swatch prices from local textile market (Sample)', 'task', 'Fabric Library', DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'Medium', 'Pending', 'Update actual supplier rates before costing.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `garment_designs` (`id`, `style_code`, `title`, `category`, `collection_id`, `status`, `fabric_id`, `primary_color`, `secondary_color`, `accent_color`, `pattern_key`, `config_json`, `design_notes`, `version_number`, `version_history_json`, `is_sample`) VALUES
(1, 'FV-ETH-001', 'A-Line Scallop Kurti (Sample)', 'Kurti', 3, 'In Review', 3, '#B8868A', '#E8DCC8', '#5A3A3D', 'paisley', '{"neckline":"sweetheart","sleeve":"three-quarter","collar":"mandarin","hem":"scalloped","silhouette":"a-line","fit":"tailored"}', 'Sample festive kurti pairing muted rose georgette with champagne zari mandarin band.', 1, '[{"version":1,"date":"2026-12-01","note":"Initial silhouette & colourway"}]', 1),
(2, 'FV-WST-002', 'Tailored Linen Studio Shirt (Sample)', 'Shirts', 2, 'Draft', 7, '#F4EFE6', '#B69158', '#1E1D1B', 'windowpane', '{"neckline":"collar","sleeve":"full","collar":"shirt-collar","hem":"curved","silhouette":"straight","fit":"relaxed"}', 'Sample summer linen button-down with French cuff detail.', 1, '[{"version":1,"date":"2026-12-01","note":"Initial draft"}]', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `costing_sheets` (`id`, `title`, `style_number`, `fabric_meters`, `fabric_rate`, `fabric_cost`, `stitching_cost`, `embroidery_cost`, `labour_cost`, `accessories_cost`, `packaging_cost`, `overhead_cost`, `total_cost`, `selling_price`, `profit_amount`, `margin_percent`, `notes`, `is_sample`) VALUES
(1, 'Festive Scallop Kurti Costing (Sample)', 'FV-ETH-001', 2.75, 380.00, 1045.00, 550.00, 450.00, 250.00, 180.00, 75.00, 100.00, 2650.00, 4200.00, 1550.00, 36.90, 'Sample costing breakdown for studio reference.', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `patterns_making` (`id`, `title`, `garment_category`, `measurement_id`, `template_name`, `seam_allowance_cm`, `pieces_json`, `grading_json`, `revisions_json`, `notes`, `is_sample`) VALUES
(1, 'Kurti Basic Block Pattern Record (Sample)', 'Kurti', 3, 'Princess-Seam Kurti Sloper', 1.50, '[{"name":"Front Bodice","cut":"1 on fold","grain":"Straight","notes":"2.5cm hem allowance"},{"name":"Back Bodice","cut":"1 on fold","grain":"Straight","notes":"Keyhole neckline facing"},{"name":"Three-Quarter Sleeve","cut":"2 mirrored","grain":"Straight","notes":"1.5cm cuff turn"}]', '[{"size":"S","bust":-2,"waist":-2,"hip":-2},{"size":"M","bust":0,"waist":0,"hip":0},{"size":"L","bust":2.5,"waist":2.5,"hip":2.5}]', '[{"rev":"R1","date":"2026-12-01","summary":"Initial sloper piece list created"}]', 'Manual pattern record for tracking cut pieces and seam allowances (not automated CAD drafting).', 1)
ON DUPLICATE KEY UPDATE `id` = `id`;

INSERT INTO `activity_log` (`id`, `module`, `action_type`, `title`, `details`) VALUES
(1, 'System', 'init', 'FASHIONVERSE Workspace Ready', 'Starter sample collections, fabrics, and size charts initialized for Deepanshi.')
ON DUPLICATE KEY UPDATE `id` = `id`;
