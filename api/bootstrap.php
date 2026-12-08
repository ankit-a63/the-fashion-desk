<?php
/**
 * Shared API bootstrap: JSON headers, session CSRF token, validation & logging helpers.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once dirname(__DIR__) . '/config/database.php';

function fv_json_headers(): void {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, no-cache, must-revalidate');
}

function fv_send_json($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fv_error(string $message, int $status = 400): void {
    fv_send_json(['ok' => false, 'error' => $message], $status);
}

function fv_csrf_token(): string {
    if (empty($_SESSION['fv_csrf_token'])) {
        $_SESSION['fv_csrf_token'] = bin2hex(random_bytes(24));
    }
    return $_SESSION['fv_csrf_token'];
}

function fv_verify_csrf(): void {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['csrf_token'] ?? '');
        $sessionToken = $_SESSION['fv_csrf_token'] ?? '';
        if ($sessionToken !== '' && $headerToken !== '' && !hash_equals($sessionToken, $headerToken)) {
            fv_error('Invalid security token. Please refresh the page.', 403);
        }
    }
}

function fv_read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        fv_error('Invalid JSON request payload.', 400);
    }
    return $decoded;
}

function fv_str(?string $val, int $maxLen = 255): string {
    $clean = trim((string)$val);
    if (mb_strlen($clean) > $maxLen) {
        $clean = mb_substr($clean, 0, $maxLen);
    }
    return $clean;
}

function fv_text(?string $val, int $maxLen = 65000): string {
    $clean = trim((string)$val);
    if (mb_strlen($clean) > $maxLen) {
        $clean = mb_substr($clean, 0, $maxLen);
    }
    return $clean;
}

function fv_num($val, float $default = 0.0, float $min = -9999999.0, float $max = 9999999.0): float {
    if ($val === null || $val === '') return $default;
    $n = (float)$val;
    return max($min, min($max, $n));
}

function fv_int($val, int $default = 0): int {
    if ($val === null || $val === '') return $default;
    return (int)$val;
}

function fv_enum(array $data, string $key, array $allowed, string $default): string {
    $val = $data[$key] ?? $default;
    return in_array($val, $allowed, true) ? $val : $default;
}

function fv_log_activity(PDO $db, string $module, string $action, string $title, string $details = ''): void {
    try {
        $stmt = $db->prepare('INSERT INTO activity_log (module, action_type, title, details) VALUES (?, ?, ?, ?)');
        $stmt->execute([fv_str($module, 80), fv_str($action, 40), fv_str($title, 200), fv_text($details, 1000)]);
    } catch (Throwable $ignored) {
        // Non-critical audit log
    }
}

function fv_is_authenticated(): bool {
    return !empty($_SESSION['fv_authenticated']) && $_SESSION['fv_authenticated'] === true;
}

function fv_init_api(bool $requireAuth = true): PDO {
    fv_json_headers();
    fv_verify_csrf();
    if ($requireAuth && !fv_is_authenticated()) {
        fv_send_json(['ok' => false, 'locked' => true, 'error' => 'Studio is locked. Please enter your passcode to continue.'], 401);
    }
    try {
        return fv_get_db();
    } catch (Throwable $e) {
        fv_error('Database connection failed. Ensure MySQL/MariaDB is running in XAMPP and fashionverse_db is accessible.', 500);
    }
}
