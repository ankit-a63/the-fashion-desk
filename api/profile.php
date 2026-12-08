<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $row = $db->query('SELECT * FROM designer_profile WHERE id = 1')->fetch();
    if (!$row) {
        $db->exec("INSERT INTO designer_profile (id, full_name, profession, institution, batch, platform_name, tagline) VALUES (1, 'Deepanshi', 'Fashion Designing Student', 'Government Polytechnic Bansdeeh Ballia', '2024–2027', 'The Fashion Desk', 'Design Beyond Imagination')");
        $row = $db->query('SELECT * FROM designer_profile WHERE id = 1')->fetch();
    }
    unset($row['passcode_hash']);
    $row['preferences'] = json_decode($row['preferences_json'] ?: '{}', true) ?: ['unit' => 'in', 'currency' => 'INR'];
    fv_send_json(['ok' => true, 'profile' => $row]);
}

if ($method === 'POST' || $method === 'PUT') {
    $data = fv_read_json_body();
    $fullName = fv_str($data['full_name'] ?? 'Deepanshi', 120) ?: 'Deepanshi';
    $profession = fv_str($data['profession'] ?? 'Fashion Designing Student', 150);
    $institution = fv_str($data['institution'] ?? 'Government Polytechnic Bansdeeh Ballia', 200);
    $batch = fv_str($data['batch'] ?? '2024–2027', 40);
    $tagline = fv_str($data['tagline'] ?? 'Design Beyond Imagination', 150);
    $bio = fv_text($data['bio'] ?? '', 3000);
    $email = fv_str($data['email'] ?? '', 160);
    $phone = fv_str($data['phone'] ?? '', 60);
    $location = fv_str($data['location'] ?? '', 160);
    $specialization = fv_str($data['specialization'] ?? '', 160);
    $avatarPath = fv_str($data['avatar_path'] ?? '', 255);
    $awards = fv_text($data['awards'] ?? '', 2000);
    $prefs = isset($data['preferences']) && is_array($data['preferences'])
        ? json_encode($data['preferences'], JSON_UNESCAPED_UNICODE)
        : ($data['preferences_json'] ?? '{"unit":"in","currency":"INR"}');

    $stmt = $db->prepare('UPDATE designer_profile SET full_name=?, profession=?, institution=?, batch=?, tagline=?, bio=?, email=?, phone=?, location=?, specialization=?, avatar_path=?, awards=?, preferences_json=? WHERE id=1');
    $stmt->execute([$fullName, $profession, $institution, $batch, $tagline, $bio, $email, $phone, $location, $specialization, $avatarPath, $awards, $prefs]);

    fv_log_activity($db, 'Settings', 'update', 'Updated designer profile', $fullName);
    $row = $db->query('SELECT * FROM designer_profile WHERE id = 1')->fetch();
    unset($row['passcode_hash']);
    $row['preferences'] = json_decode($row['preferences_json'] ?: '{}', true) ?: ['unit' => 'in', 'currency' => 'INR'];
    fv_send_json(['ok' => true, 'profile' => $row]);
}

fv_error('Method not allowed', 405);
