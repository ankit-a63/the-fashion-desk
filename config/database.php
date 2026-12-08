<?php
require_once __DIR__ . '/config.php';

/**
 * Returns a singleton PDO connection to MariaDB / MySQL.
 * Automatically bootstraps schema from sql/fashionverse.sql if database is missing.
 */
function fv_get_db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', FV_DB_HOST, FV_DB_PORT, FV_DB_NAME);

    try {
        $pdo = new PDO($dsn, FV_DB_USER, FV_DB_PASS, $options);
        fv_ensure_schema($pdo);
        return $pdo;
    } catch (PDOException $e) {
        // Unknown database (1049) -> try auto-initializing from sql/fashionverse.sql
        if ((int)$e->getCode() === 1049 || strpos($e->getMessage(), 'Unknown database') !== false) {
            $baseDsn = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', FV_DB_HOST, FV_DB_PORT);
            $tempPdo = new PDO($baseDsn, FV_DB_USER, FV_DB_PASS, $options);
            $sqlPath = FV_ROOT_DIR . DIRECTORY_SEPARATOR . 'sql' . DIRECTORY_SEPARATOR . 'fashionverse.sql';
            if (!file_exists($sqlPath)) {
                throw new RuntimeException('Database schema file sql/fashionverse.sql not found.');
            }
            $sql = file_get_contents($sqlPath);
            fv_execute_sql_batch($tempPdo, $sql);
            $pdo = new PDO($dsn, FV_DB_USER, FV_DB_PASS, $options);
            fv_ensure_schema($pdo);
            return $pdo;
        }
        throw $e;
    }
}

/**
 * Ensures incremental columns/branding updates exist on already-imported DBs.
 */
function fv_ensure_schema(PDO $pdo): void {
    static $checked = false;
    if ($checked) return;
    $checked = true;
    try {
        $cols = $pdo->query('SHOW COLUMNS FROM designer_profile')->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('passcode_hash', $cols, true)) {
            $pdo->exec('ALTER TABLE designer_profile ADD COLUMN passcode_hash VARCHAR(255) NULL AFTER awards');
        }
        $stmt = $pdo->prepare("UPDATE designer_profile SET platform_name = 'The Fashion Desk', passcode_hash = COALESCE(NULLIF(passcode_hash, ''), ?) WHERE id = 1");
        $stmt->execute([FV_DEFAULT_PASSCODE_HASH]);

        $pdo->exec("CREATE TABLE IF NOT EXISTS `jewellery_designs` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $jCount = (int)$pdo->query('SELECT COUNT(*) FROM jewellery_designs')->fetchColumn();
        if ($jCount === 0) {
            $pdo->exec("INSERT INTO `jewellery_designs` (`id`, `style_code`, `title`, `category`, `body_part`, `collection_id`, `status`, `metal_finish`, `metal_color`, `gem_color`, `accent_color`, `config_json`, `weight_grams`, `estimated_cost`, `design_notes`, `version_number`, `version_history_json`, `is_sample`) VALUES
            (1, 'FV-JW-001', 'Royal Kundan Choker (Sample)', 'Choker', 'Neck', 1, 'In Review', '22K Yellow Gold', '#D4AF72', '#9E2438', '#FBF8F3', '{\"craft\":\"kundan\",\"stoneShape\":\"teardrop\",\"tiers\":2,\"pearlDrops\":true,\"stoneScale\":1.0}', 68.50, 18500.00, 'Sample bridal kundan choker with pearl drop fringe and ruby cabochons.', 1, '[{\"version\":1,\"date\":\"2026-12-01\",\"note\":\"Initial bridal choker draft\"}]', 1),
            (2, 'FV-JW-002', 'Meenakari Chandbali Jhumka (Sample)', 'Chandbali', 'Ear', 3, 'Draft', 'Antique Brass', '#C89E54', '#1E6F4E', '#FBF8F3', '{\"craft\":\"meenakari\",\"stoneShape\":\"round\",\"tiers\":2,\"pearlDrops\":true,\"stoneScale\":1.0}', 24.00, 4200.00, 'Sample festive crescent earrings with emerald enamel and ghungroo pearl drops.', 1, '[{\"version\":1,\"date\":\"2026-12-01\",\"note\":\"Initial chandbali draft\"}]', 1)
            ON DUPLICATE KEY UPDATE `id` = `id`");
        }
    } catch (Throwable $ignored) {
        // Skip if schema not ready yet
    }
}

/**
 * Splits and executes multi-statement SQL setup script safely.
 */
function fv_execute_sql_batch(PDO $pdo, string $sql): void {
    $lines = preg_split('/\R/', $sql);
    $buffer = '';
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '--') || str_starts_with($trimmed, '#')) {
            continue;
        }
        $buffer .= $line . "\n";
        if (str_ends_with($trimmed, ';')) {
            $pdo->exec($buffer);
            $buffer = '';
        }
    }
    if (trim($buffer) !== '') {
        $pdo->exec($buffer);
    }
}
