<?php
/**
 * FASHIONVERSE Configuration
 * Server-side only — never expose credentials to client code.
 */

define('FV_APP_NAME', 'The Fashion Desk');
define('FV_DEFAULT_PASSCODE_HASH', '$2y$10$b/XgplUi2ge0xhOzF1cYkuuL499SwN9jVli7ped3q4cxOvNWs7OGG');
define('FV_ROOT_DIR', dirname(__DIR__));
define('FV_UPLOAD_DIR', FV_ROOT_DIR . DIRECTORY_SEPARATOR . 'uploads');
define('FV_MAX_UPLOAD_BYTES', 5 * 1024 * 1024); // 5 MB

// Optional local override file (not exposed to web)
$localConfig = __DIR__ . DIRECTORY_SEPARATOR . 'config.local.php';
if (file_exists($localConfig)) {
    require_once $localConfig;
}

if (!defined('FV_DB_HOST')) define('FV_DB_HOST', getenv('FV_DB_HOST') ?: '127.0.0.1');
if (!defined('FV_DB_PORT')) define('FV_DB_PORT', getenv('FV_DB_PORT') ?: '3306');
if (!defined('FV_DB_NAME')) define('FV_DB_NAME', getenv('FV_DB_NAME') ?: 'fashionverse_db');
if (!defined('FV_DB_USER')) define('FV_DB_USER', getenv('FV_DB_USER') ?: 'root');
if (!defined('FV_DB_PASS')) define('FV_DB_PASS', getenv('FV_DB_PASS') !== false ? getenv('FV_DB_PASS') : '');
