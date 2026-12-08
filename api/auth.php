<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api(false);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $row = $db->query('SELECT full_name, platform_name, profession, institution, batch FROM designer_profile WHERE id = 1')->fetch();
    fv_send_json([
        'ok' => true,
        'authenticated' => fv_is_authenticated(),
        'platform_name' => $row['platform_name'] ?? 'The Fashion Desk',
        'full_name' => $row['full_name'] ?? 'Deepanshi',
    ]);
}

if ($method !== 'POST') {
    fv_error('Method not allowed', 405);
}

$data = fv_read_json_body();
$action = fv_str($data['action'] ?? 'login', 30);

if ($action === 'logout') {
    $_SESSION['fv_authenticated'] = false;
    unset($_SESSION['fv_authenticated']);
    session_regenerate_id(true);
    fv_send_json(['ok' => true, 'authenticated' => false]);
}

if ($action === 'login') {
    $pass = (string)($data['password'] ?? '');
    if ($pass === '') {
        fv_error('Please enter the studio passcode.', 400);
    }
    $hash = (string)$db->query('SELECT passcode_hash FROM designer_profile WHERE id = 1')->fetchColumn();
    if ($hash === '') {
        $hash = FV_DEFAULT_PASSCODE_HASH;
    }
    if (!password_verify($pass, $hash)) {
        fv_error('Incorrect passcode. Please try again.', 401);
    }
    session_regenerate_id(true);
    $_SESSION['fv_authenticated'] = true;
    fv_log_activity($db, 'Security', 'unlock', 'Unlocked The Fashion Desk Atelier');
    fv_send_json(['ok' => true, 'authenticated' => true]);
}

if ($action === 'change_password') {
    if (!fv_is_authenticated()) {
        fv_error('Please unlock the studio first.', 401);
    }
    $current = (string)($data['current_password'] ?? '');
    $next = (string)($data['new_password'] ?? '');
    if (strlen($next) < 4) {
        fv_error('New passcode must be at least 4 characters.');
    }
    $hash = (string)$db->query('SELECT passcode_hash FROM designer_profile WHERE id = 1')->fetchColumn();
    if ($hash === '') {
        $hash = FV_DEFAULT_PASSCODE_HASH;
    }
    if (!password_verify($current, $hash)) {
        fv_error('Current passcode is incorrect.', 401);
    }
    $newHash = password_hash($next, PASSWORD_DEFAULT);
    $stmt = $db->prepare('UPDATE designer_profile SET passcode_hash = ? WHERE id = 1');
    $stmt->execute([$newHash]);
    fv_log_activity($db, 'Security', 'update', 'Updated studio access passcode');
    fv_send_json(['ok' => true, 'message' => 'Studio passcode updated successfully.']);
}

fv_error('Unsupported auth action.', 400);
