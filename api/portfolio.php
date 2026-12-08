<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $lookbooks = $db->query('SELECT * FROM lookbooks ORDER BY updated_at DESC, id DESC')->fetchAll();
    foreach ($lookbooks as &$l) {
        $l['pages'] = json_decode($l['pages_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'lookbooks' => $lookbooks]);
}

$data = fv_read_json_body();

if ($method === 'POST' || $method === 'PUT') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Lookbook title is required.');
    $pagesJson = json_encode($data['pages'] ?? [], JSON_UNESCAPED_UNICODE);
    $incProfile = !empty($data['include_profile']) ? 1 : 0;

    if ($method === 'POST') {
        $stmt = $db->prepare('INSERT INTO lookbooks (title, season, subtitle, intro_notes, include_profile, pages_json, is_sample) VALUES (?, ?, ?, ?, ?, ?, 0)');
        $stmt->execute([$title, fv_str($data['season'] ?? '2026', 80), fv_str($data['subtitle'] ?? '', 200), fv_text($data['intro_notes'] ?? '', 4000), $incProfile, $pagesJson]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Portfolio & Lookbook', 'create', 'Created lookbook: ' . $title);
        fv_send_json(['ok' => true, 'id' => $id], 201);
    } else {
        $id = fv_int($data['id'] ?? 0);
        if ($id <= 0) fv_error('Invalid lookbook ID.');
        $stmt = $db->prepare('UPDATE lookbooks SET title=?, season=?, subtitle=?, intro_notes=?, include_profile=?, pages_json=?, is_sample=0 WHERE id=?');
        $stmt->execute([$title, fv_str($data['season'] ?? '2026', 80), fv_str($data['subtitle'] ?? '', 200), fv_text($data['intro_notes'] ?? '', 4000), $incProfile, $pagesJson, $id]);
        fv_log_activity($db, 'Portfolio & Lookbook', 'update', 'Updated lookbook: ' . $title);
        fv_send_json(['ok' => true]);
    }
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid lookbook ID.');
    $db->prepare('DELETE FROM lookbooks WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
