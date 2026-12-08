<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT g.*, c.title AS collection_title, f.name AS fabric_name FROM garment_designs g LEFT JOIN collections c ON c.id = g.collection_id LEFT JOIN fabrics f ON f.id = g.fabric_id ORDER BY g.updated_at DESC, g.id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['config'] = json_decode($r['config_json'] ?: '{}', true) ?: [];
        $r['version_history'] = json_decode($r['version_history_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'designs' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Garment design title is required.');
    $styleCode = fv_str($data['style_code'] ?? ('FV-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5))), 60);
    $configJson = is_string($data['config_json'] ?? null) ? $data['config_json'] : json_encode($data['config'] ?? []);
    $history = [['version' => 1, 'date' => date('Y-m-d H:i'), 'note' => fv_str($data['version_note'] ?? 'Initial version saved', 200), 'config' => json_decode($configJson, true), 'primary_color' => fv_str($data['primary_color'] ?? '#B8868A', 16), 'secondary_color' => fv_str($data['secondary_color'] ?? '#E8DCC8', 16)]];

    $stmt = $db->prepare('INSERT INTO garment_designs (style_code, title, category, collection_id, status, fabric_id, primary_color, secondary_color, accent_color, pattern_key, config_json, design_notes, version_number, version_history_json, thumbnail_svg, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0)');
    $stmt->execute([
        $styleCode,
        $title,
        fv_str($data['category'] ?? 'Kurti', 80),
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        fv_enum($data, 'status', ['Draft','In Review','Finalized'], 'Draft'),
        !empty($data['fabric_id']) ? fv_int($data['fabric_id']) : null,
        fv_str($data['primary_color'] ?? '#B8868A', 16),
        fv_str($data['secondary_color'] ?? '#E8DCC8', 16),
        fv_str($data['accent_color'] ?? '#1E1D1B', 16),
        fv_str($data['pattern_key'] ?? 'none', 60),
        $configJson,
        fv_text($data['design_notes'] ?? '', 5000),
        json_encode($history, JSON_UNESCAPED_UNICODE),
        fv_text($data['thumbnail_svg'] ?? '', 64000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Garment Studio', 'create', 'Created garment design: ' . $title . ' (' . $styleCode . ')');
    fv_send_json(['ok' => true, 'id' => $id, 'style_code' => $styleCode], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    if ($id <= 0) fv_error('Invalid design ID.');
    $existing = $db->prepare('SELECT * FROM garment_designs WHERE id = ?');
    $existing->execute([$id]);
    $cur = $existing->fetch();
    if (!$cur) fv_error('Design not found.', 404);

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
            'primary_color' => fv_str($data['primary_color'] ?? $cur['primary_color'], 16),
            'secondary_color' => fv_str($data['secondary_color'] ?? $cur['secondary_color'], 16),
        ];
    }

    $stmt = $db->prepare('UPDATE garment_designs SET style_code=?, title=?, category=?, collection_id=?, status=?, fabric_id=?, primary_color=?, secondary_color=?, accent_color=?, pattern_key=?, config_json=?, design_notes=?, version_number=?, version_history_json=?, thumbnail_svg=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $styleCode,
        $title,
        fv_str($data['category'] ?? $cur['category'], 80),
        !empty($data['collection_id']) ? fv_int($data['collection_id']) : null,
        in_array($data['status'] ?? $cur['status'], ['Draft','In Review','Finalized'], true) ? ($data['status'] ?? $cur['status']) : 'Draft',
        !empty($data['fabric_id']) ? fv_int($data['fabric_id']) : null,
        fv_str($data['primary_color'] ?? $cur['primary_color'], 16),
        fv_str($data['secondary_color'] ?? $cur['secondary_color'], 16),
        fv_str($data['accent_color'] ?? $cur['accent_color'], 16),
        fv_str($data['pattern_key'] ?? $cur['pattern_key'], 60),
        $configJson,
        fv_text($data['design_notes'] ?? $cur['design_notes'], 5000),
        $newVer,
        json_encode($history, JSON_UNESCAPED_UNICODE),
        fv_text($data['thumbnail_svg'] ?? $cur['thumbnail_svg'], 64000),
        $id,
    ]);
    fv_log_activity($db, 'Garment Studio', 'update', 'Saved ' . $title . ' (v' . $newVer . ')');
    fv_send_json(['ok' => true, 'version_number' => $newVer]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid design ID.');
    $db->prepare('DELETE FROM garment_designs WHERE id = ?')->execute([$id]);
    fv_log_activity($db, 'Garment Studio', 'delete', 'Deleted garment design #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
