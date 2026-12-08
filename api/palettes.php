<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $palettes = $db->query('SELECT * FROM color_palettes ORDER BY is_sample ASC, id DESC')->fetchAll();
    foreach ($palettes as &$p) {
        $p['colors'] = json_decode($p['colors_json'] ?: '[]', true) ?: [];
    }
    $patterns = $db->query('SELECT * FROM patterns ORDER BY is_sample ASC, id DESC')->fetchAll();
    fv_send_json(['ok' => true, 'palettes' => $palettes, 'patterns' => $patterns]);
}

$data = fv_read_json_body();
$entity = fv_str($data['entity'] ?? ($_GET['entity'] ?? 'palette'), 20);

if ($method === 'POST') {
    if ($entity === 'pattern') {
        $name = fv_str($data['name'] ?? '', 140);
        if ($name === '') fv_error('Pattern name is required.');
        $allowedCats = ['Floral','Geometric','Traditional Indian','Custom'];
        $cat = fv_enum($data, 'category', $allowedCats, 'Custom');
        $stmt = $db->prepare('INSERT INTO patterns (name, category, svg_markup, image_path, default_scale, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, 0)');
        $stmt->execute([
            $name,
            $cat,
            fv_text($data['svg_markup'] ?? '', 30000),
            fv_str($data['image_path'] ?? '', 255),
            fv_num($data['default_scale'] ?? 1.0, 1.0, 0.2, 5.0),
            fv_text($data['notes'] ?? '', 2000),
        ]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Colour & Pattern Studio', 'create', 'Saved pattern: ' . $name);
        fv_send_json(['ok' => true, 'id' => $id], 201);
    }

    $name = fv_str($data['name'] ?? '', 140);
    if ($name === '') fv_error('Palette name is required.');
    $colors = $data['colors'] ?? [];
    if (!is_array($colors) || count($colors) === 0) fv_error('Provide at least one hex colour.');
    $stmt = $db->prepare('INSERT INTO color_palettes (name, season, harmony_type, colors_json, notes, is_sample) VALUES (?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $name,
        fv_str($data['season'] ?? '2026', 80),
        fv_str($data['harmony_type'] ?? 'Custom', 60),
        json_encode(array_values($colors)),
        fv_text($data['notes'] ?? '', 2000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Colour & Pattern Studio', 'create', 'Saved palette: ' . $name);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    if ($entity === 'pattern') {
        $db->prepare('DELETE FROM patterns WHERE id = ?')->execute([$id]);
    } else {
        $db->prepare('DELETE FROM color_palettes WHERE id = ?')->execute([$id]);
    }
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
