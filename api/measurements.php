<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT * FROM measurements ORDER BY is_sample ASC, id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['custom_fields'] = json_decode($r['custom_fields_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'measurements' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $name = fv_str($data['profile_name'] ?? '', 140);
    if ($name === '') fv_error('Profile name is required.');
    $unit = fv_enum($data, 'unit', ['cm', 'in'], 'in');
    $custom = is_array($data['custom_fields'] ?? null) ? json_encode($data['custom_fields'], JSON_UNESCAPED_UNICODE) : '[]';

    $stmt = $db->prepare('INSERT INTO measurements (profile_name, size_label, unit, bust, waist, hip, shoulder, sleeve_length, garment_length, neck, custom_fields_json, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $name,
        fv_str($data['size_label'] ?? 'Custom', 24),
        $unit,
        fv_num($data['bust'] ?? 0, 0, 0),
        fv_num($data['waist'] ?? 0, 0, 0),
        fv_num($data['hip'] ?? 0, 0, 0),
        fv_num($data['shoulder'] ?? 0, 0, 0),
        fv_num($data['sleeve_length'] ?? 0, 0, 0),
        fv_num($data['garment_length'] ?? 0, 0, 0),
        fv_num($data['neck'] ?? 0, 0, 0),
        $custom,
        fv_text($data['notes'] ?? '', 3000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Measurements', 'create', 'Saved measurement profile: ' . $name);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    $name = fv_str($data['profile_name'] ?? '', 140);
    if ($id <= 0 || $name === '') fv_error('Measurement ID and profile name are required.');
    $unit = fv_enum($data, 'unit', ['cm', 'in'], 'in');
    $custom = is_array($data['custom_fields'] ?? null) ? json_encode($data['custom_fields'], JSON_UNESCAPED_UNICODE) : '[]';

    $stmt = $db->prepare('UPDATE measurements SET profile_name=?, size_label=?, unit=?, bust=?, waist=?, hip=?, shoulder=?, sleeve_length=?, garment_length=?, neck=?, custom_fields_json=?, notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $name,
        fv_str($data['size_label'] ?? 'Custom', 24),
        $unit,
        fv_num($data['bust'] ?? 0, 0, 0),
        fv_num($data['waist'] ?? 0, 0, 0),
        fv_num($data['hip'] ?? 0, 0, 0),
        fv_num($data['shoulder'] ?? 0, 0, 0),
        fv_num($data['sleeve_length'] ?? 0, 0, 0),
        fv_num($data['garment_length'] ?? 0, 0, 0),
        fv_num($data['neck'] ?? 0, 0, 0),
        $custom,
        fv_text($data['notes'] ?? '', 3000),
        $id,
    ]);
    fv_log_activity($db, 'Measurements', 'update', 'Updated measurement profile: ' . $name);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    $db->prepare('DELETE FROM measurements WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
