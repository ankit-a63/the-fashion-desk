<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT j.*, c.title AS collection_title FROM jewellery_designs j LEFT JOIN collections c ON c.id = j.collection_id ORDER BY j.updated_at DESC, j.id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['config'] = json_decode($r['config_json'] ?: '{}', true) ?: [];
        $r['version_history'] = json_decode($r['version_history_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'jewellery' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Jewellery design title is required.');
    $styleCode = fv_str($data['style_code'] ?? ('FV-JW-' . strtoupper(substr(bin2hex(random_bytes(2)), 0, 4))), 60);
    $configJson = is_string($data['config_json'] ?? null) ? $data['config_json'] : json_encode($data['config'] ?? []);
    $history = [[
        'version' => 1,
        'date' => date('Y-m-d H:i'),
        'note' => fv_str($data['version_note'] ?? 'Initial jewellery design', 200),
        'config' => json_decode($configJson, true),
        'metal_color' => fv_str($data['metal_color'] ?? '#D4AF72', 16),
        'gem_color' => fv_str($data['gem_color'] ?? '#9E2438', 16),
        'accent_color' => fv_str($data['accent_color'] ?? '#FBF8F3', 16),
    ]];

    $stmt = $db->prepare('INSERT INTO jewellery_designs (style_code, title, category, body_part, collection_id, status, metal_finish, metal_color, gem_color, accent_color, config_json, weight_grams, estimated_cost, design_notes, version_number, version_history_json, thumbnail_svg, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0)');
    $stmt->execute([
        $styleCode,
        $title,
        fv_str($data['category'] ?? 'Necklace', 80),
        fv_str($data['body_part'] ?? 'Neck', 60),
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        fv_enum($data, 'status', ['Draft','In Review','Finalized'], 'Draft'),
        fv_str($data['metal_finish'] ?? '22K Yellow Gold', 60),
        fv_str($data['metal_color'] ?? '#D4AF72', 16),
        fv_str($data['gem_color'] ?? '#9E2438', 16),
        fv_str($data['accent_color'] ?? '#FBF8F3', 16),
        $configJson,
        fv_num($data['weight_grams'] ?? 25, 25, 0),
        fv_num($data['estimated_cost'] ?? 0, 0, 0),
        fv_text($data['design_notes'] ?? '', 5000),
        json_encode($history, JSON_UNESCAPED_UNICODE),
        fv_text($data['thumbnail_svg'] ?? '', 64000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Jewellery Studio', 'create', 'Created jewellery design: ' . $title . ' (' . $styleCode . ')');
    fv_send_json(['ok' => true, 'id' => $id, 'style_code' => $styleCode], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    if ($id <= 0) fv_error('Invalid jewellery design ID.');
    $existing = $db->prepare('SELECT * FROM jewellery_designs WHERE id = ?');
    $existing->execute([$id]);
    $cur = $existing->fetch();
    if (!$cur) fv_error('Jewellery design not found.', 404);

    $title = fv_str($data['title'] ?? $cur['title'], 180);
    $styleCode = fv_str($data['style_code'] ?? $cur['style_code'], 60);
    $configJson = is_string($data['config_json'] ?? null) ? $data['config_json'] : json_encode($data['config'] ?? json_decode($cur['config_json'], true));
    $history = json_decode($cur['version_history_json'] ?: '[]', true) ?: [];
    $newVer = (int)$cur['version_number'];
    if (!empty($data['save_new_version'])) {
        $newVer++;
        $history[] = [
            'version' => $newVer,
            'date' => date('Y-m-d H:i'),
            'note' => fv_str($data['version_note'] ?? ('Revision v' . $newVer), 200),
            'config' => json_decode($configJson, true),
            'metal_color' => fv_str($data['metal_color'] ?? $cur['metal_color'], 16),
            'gem_color' => fv_str($data['gem_color'] ?? $cur['gem_color'], 16),
            'accent_color' => fv_str($data['accent_color'] ?? $cur['accent_color'], 16),
        ];
    }

    $stmt = $db->prepare('UPDATE jewellery_designs SET style_code=?, title=?, category=?, body_part=?, collection_id=?, status=?, metal_finish=?, metal_color=?, gem_color=?, accent_color=?, config_json=?, weight_grams=?, estimated_cost=?, design_notes=?, version_number=?, version_history_json=?, thumbnail_svg=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $styleCode,
        $title,
        fv_str($data['category'] ?? $cur['category'], 80),
        fv_str($data['body_part'] ?? $cur['body_part'], 60),
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        fv_enum($data, 'status', ['Draft','In Review','Finalized'], $cur['status']),
        fv_str($data['metal_finish'] ?? $cur['metal_finish'], 60),
        fv_str($data['metal_color'] ?? $cur['metal_color'], 16),
        fv_str($data['gem_color'] ?? $cur['gem_color'], 16),
        fv_str($data['accent_color'] ?? $cur['accent_color'], 16),
        $configJson,
        fv_num($data['weight_grams'] ?? $cur['weight_grams'], 25, 0),
        fv_num($data['estimated_cost'] ?? $cur['estimated_cost'], 0, 0),
        fv_text($data['design_notes'] ?? $cur['design_notes'], 5000),
        $newVer,
        json_encode($history, JSON_UNESCAPED_UNICODE),
        fv_text($data['thumbnail_svg'] ?? $cur['thumbnail_svg'], 64000),
        $id,
    ]);
    fv_log_activity($db, 'Jewellery Studio', 'update', 'Saved jewellery ' . $title . ' (v' . $newVer . ')');
    fv_send_json(['ok' => true, 'version_number' => $newVer]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid jewellery design ID.');
    $db->prepare('DELETE FROM jewellery_designs WHERE id = ?')->execute([$id]);
    fv_log_activity($db, 'Jewellery Studio', 'delete', 'Deleted jewellery design #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
