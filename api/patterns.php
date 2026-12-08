<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT p.*, m.profile_name AS measurement_name FROM patterns_making p LEFT JOIN measurements m ON m.id = p.measurement_id ORDER BY p.updated_at DESC, p.id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['pieces'] = json_decode($r['pieces_json'] ?: '[]', true) ?: [];
        $r['grading'] = json_decode($r['grading_json'] ?: '[]', true) ?: [];
        $r['revisions'] = json_decode($r['revisions_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'patterns' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 160);
    if ($title === '') fv_error('Pattern title is required.');
    $pieces = json_encode($data['pieces'] ?? [], JSON_UNESCAPED_UNICODE);
    $grading = json_encode($data['grading'] ?? [], JSON_UNESCAPED_UNICODE);
    $revs = json_encode($data['revisions'] ?? [['rev' => 'R1', 'date' => date('Y-m-d'), 'summary' => 'Initial pattern record']], JSON_UNESCAPED_UNICODE);

    $stmt = $db->prepare('INSERT INTO patterns_making (title, garment_category, measurement_id, template_name, seam_allowance_cm, pieces_json, grading_json, revisions_json, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $title,
        fv_str($data['garment_category'] ?? 'Kurti', 80),
        !empty($data['measurement_id']) ? fv_int($data['measurement_id']) : null,
        fv_str($data['template_name'] ?? 'Custom Sloper', 120),
        fv_num($data['seam_allowance_cm'] ?? 1.5, 1.5, 0, 10),
        $pieces,
        $grading,
        $revs,
        fv_text($data['notes'] ?? '', 4000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Pattern Making', 'create', 'Created pattern record: ' . $title);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    $title = fv_str($data['title'] ?? '', 160);
    if ($id <= 0 || $title === '') fv_error('Pattern ID and title are required.');
    $pieces = json_encode($data['pieces'] ?? [], JSON_UNESCAPED_UNICODE);
    $grading = json_encode($data['grading'] ?? [], JSON_UNESCAPED_UNICODE);
    $revs = json_encode($data['revisions'] ?? [], JSON_UNESCAPED_UNICODE);

    $stmt = $db->prepare('UPDATE patterns_making SET title=?, garment_category=?, measurement_id=?, template_name=?, seam_allowance_cm=?, pieces_json=?, grading_json=?, revisions_json=?, notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $title,
        fv_str($data['garment_category'] ?? 'Kurti', 80),
        !empty($data['measurement_id']) ? fv_int($data['measurement_id']) : null,
        fv_str($data['template_name'] ?? 'Custom Sloper', 120),
        fv_num($data['seam_allowance_cm'] ?? 1.5, 1.5, 0, 10),
        $pieces,
        $grading,
        $revs,
        fv_text($data['notes'] ?? '', 4000),
        $id,
    ]);
    fv_log_activity($db, 'Pattern Making', 'update', 'Updated pattern record: ' . $title);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    $db->prepare('DELETE FROM patterns_making WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
