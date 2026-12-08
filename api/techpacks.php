<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT t.*, c.title AS collection_title, m.profile_name AS measurement_name FROM tech_packs t LEFT JOIN collections c ON c.id = t.collection_id LEFT JOIN measurements m ON m.id = t.measurement_id ORDER BY t.updated_at DESC, t.id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['trims'] = json_decode($r['trims_json'] ?: '[]', true) ?: [];
        $r['bom'] = json_decode($r['bom_json'] ?: '[]', true) ?: [];
        $r['size_specs'] = json_decode($r['size_specs_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'tech_packs' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $style = fv_str($data['style_number'] ?? '', 60);
    $name = fv_str($data['garment_name'] ?? '', 180);
    if ($style === '' || $name === '') fv_error('Style number and garment name are required.');

    $stmt = $db->prepare('INSERT INTO tech_packs (style_number, garment_name, garment_design_id, collection_id, season, fabric_details, color_details, measurement_id, construction_notes, stitching_details, trims_json, bom_json, size_specs_json, front_image, back_image, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $style,
        $name,
        !empty($data['garment_design_id']) ? fv_int($data['garment_design_id']) : null,
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        fv_str($data['season'] ?? '2026', 80),
        fv_text($data['fabric_details'] ?? '', 4000),
        fv_text($data['color_details'] ?? '', 2000),
        !empty($data['measurement_id']) ? fv_int($data['measurement_id']) : null,
        fv_text($data['construction_notes'] ?? '', 5000),
        fv_text($data['stitching_details'] ?? '', 4000),
        json_encode($data['trims'] ?? [], JSON_UNESCAPED_UNICODE),
        json_encode($data['bom'] ?? [], JSON_UNESCAPED_UNICODE),
        json_encode($data['size_specs'] ?? [], JSON_UNESCAPED_UNICODE),
        fv_text($data['front_image'] ?? '', 65000),
        fv_text($data['back_image'] ?? '', 65000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Technical Pack', 'create', 'Generated tech pack: ' . $style . ' - ' . $name);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    $style = fv_str($data['style_number'] ?? '', 60);
    $name = fv_str($data['garment_name'] ?? '', 180);
    if ($id <= 0 || $style === '' || $name === '') fv_error('ID, style number, and garment name are required.');

    $stmt = $db->prepare('UPDATE tech_packs SET style_number=?, garment_name=?, garment_design_id=?, collection_id=?, season=?, fabric_details=?, color_details=?, measurement_id=?, construction_notes=?, stitching_details=?, trims_json=?, bom_json=?, size_specs_json=?, front_image=?, back_image=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $style,
        $name,
        !empty($data['garment_design_id']) ? fv_int($data['garment_design_id']) : null,
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        fv_str($data['season'] ?? '2026', 80),
        fv_text($data['fabric_details'] ?? '', 4000),
        fv_text($data['color_details'] ?? '', 2000),
        !empty($data['measurement_id']) ? fv_int($data['measurement_id']) : null,
        fv_text($data['construction_notes'] ?? '', 5000),
        fv_text($data['stitching_details'] ?? '', 4000),
        json_encode($data['trims'] ?? [], JSON_UNESCAPED_UNICODE),
        json_encode($data['bom'] ?? [], JSON_UNESCAPED_UNICODE),
        json_encode($data['size_specs'] ?? [], JSON_UNESCAPED_UNICODE),
        fv_text($data['front_image'] ?? '', 65000),
        fv_text($data['back_image'] ?? '', 65000),
        $id,
    ]);
    fv_log_activity($db, 'Technical Pack', 'update', 'Updated tech pack: ' . $style);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    $db->prepare('DELETE FROM tech_packs WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
