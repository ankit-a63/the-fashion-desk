<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT * FROM fabrics ORDER BY is_sample ASC, id DESC')->fetchAll();
    fv_send_json(['ok' => true, 'fabrics' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $name = fv_str($data['name'] ?? '', 140);
    if ($name === '') fv_error('Fabric name is required.');
    $stmt = $db->prepare('INSERT INTO fabrics (name, category, composition, width_cm, gsm_weight, supplier_name, supplier_contact, price_per_meter, stock_meters, color_family, swatch_hex, image_path, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $name,
        fv_str($data['category'] ?? 'Cotton', 80),
        fv_str($data['composition'] ?? '100% Cotton', 180),
        fv_num($data['width_cm'] ?? 112, 112, 10, 400),
        fv_int($data['gsm_weight'] ?? 120),
        fv_str($data['supplier_name'] ?? '', 160),
        fv_str($data['supplier_contact'] ?? '', 160),
        fv_num($data['price_per_meter'] ?? 0, 0, 0),
        fv_num($data['stock_meters'] ?? 0, 0, 0),
        fv_str($data['color_family'] ?? '', 80),
        fv_str($data['swatch_hex'] ?? '#E8DCC8', 16),
        fv_str($data['image_path'] ?? '', 255),
        fv_text($data['notes'] ?? '', 3000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Fabric Library', 'create', 'Added fabric: ' . $name);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    $name = fv_str($data['name'] ?? '', 140);
    if ($id <= 0 || $name === '') fv_error('Fabric ID and name are required.');
    $stmt = $db->prepare('UPDATE fabrics SET name=?, category=?, composition=?, width_cm=?, gsm_weight=?, supplier_name=?, supplier_contact=?, price_per_meter=?, stock_meters=?, color_family=?, swatch_hex=?, image_path=?, notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $name,
        fv_str($data['category'] ?? 'Cotton', 80),
        fv_str($data['composition'] ?? '', 180),
        fv_num($data['width_cm'] ?? 112, 112, 10, 400),
        fv_int($data['gsm_weight'] ?? 120),
        fv_str($data['supplier_name'] ?? '', 160),
        fv_str($data['supplier_contact'] ?? '', 160),
        fv_num($data['price_per_meter'] ?? 0, 0, 0),
        fv_num($data['stock_meters'] ?? 0, 0, 0),
        fv_str($data['color_family'] ?? '', 80),
        fv_str($data['swatch_hex'] ?? '#E8DCC8', 16),
        fv_str($data['image_path'] ?? '', 255),
        fv_text($data['notes'] ?? '', 3000),
        $id,
    ]);
    fv_log_activity($db, 'Fabric Library', 'update', 'Updated fabric: ' . $name);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid fabric ID.');
    $db->prepare('DELETE FROM fabrics WHERE id = ?')->execute([$id]);
    fv_log_activity($db, 'Fabric Library', 'delete', 'Deleted fabric #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
