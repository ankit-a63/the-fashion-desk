<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT * FROM samples_production ORDER BY updated_at DESC, id DESC')->fetchAll();
    foreach ($rows as &$r) {
        $r['qc_checklist'] = json_decode($r['qc_checklist_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'items' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST' || $method === 'PUT') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Sample / Production title is required.');
    $stage = fv_enum($data, 'sample_stage', ['Proto','Fit','PP Sample','Size Set','Production'], 'Proto');
    $approval = fv_enum($data, 'approval_status', ['Pending','Revision Needed','Approved'], 'Pending');
    $qc = json_encode($data['qc_checklist'] ?? [], JSON_UNESCAPED_UNICODE);
    $due = !empty($data['due_date']) ? fv_str($data['due_date'], 20) : null;
    $progress = max(0, min(100, fv_int($data['progress_percent'] ?? 20)));

    if ($method === 'POST') {
        $stmt = $db->prepare('INSERT INTO samples_production (title, style_number, sample_stage, dev_status, approval_status, quantity, tailor_name, tailor_contact, fitting_feedback, revision_notes, qc_checklist_json, progress_percent, due_date, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
        $stmt->execute([
            $title, fv_str($data['style_number'] ?? '', 60), $stage,
            fv_str($data['dev_status'] ?? 'In Cutting', 80), $approval,
            max(1, fv_int($data['quantity'] ?? 1)),
            fv_str($data['tailor_name'] ?? '', 140), fv_str($data['tailor_contact'] ?? '', 120),
            fv_text($data['fitting_feedback'] ?? '', 4000), fv_text($data['revision_notes'] ?? '', 4000),
            $qc, $progress, $due
        ]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Sampling & Production', 'create', 'Added sample record: ' . $title);
        fv_send_json(['ok' => true, 'id' => $id], 201);
    } else {
        $id = fv_int($data['id'] ?? 0);
        if ($id <= 0) fv_error('Invalid sample ID.');
        $stmt = $db->prepare('UPDATE samples_production SET title=?, style_number=?, sample_stage=?, dev_status=?, approval_status=?, quantity=?, tailor_name=?, tailor_contact=?, fitting_feedback=?, revision_notes=?, qc_checklist_json=?, progress_percent=?, due_date=?, is_sample=0 WHERE id=?');
        $stmt->execute([
            $title, fv_str($data['style_number'] ?? '', 60), $stage,
            fv_str($data['dev_status'] ?? 'In Cutting', 80), $approval,
            max(1, fv_int($data['quantity'] ?? 1)),
            fv_str($data['tailor_name'] ?? '', 140), fv_str($data['tailor_contact'] ?? '', 120),
            fv_text($data['fitting_feedback'] ?? '', 4000), fv_text($data['revision_notes'] ?? '', 4000),
            $qc, $progress, $due, $id
        ]);
        fv_log_activity($db, 'Sampling & Production', 'update', 'Updated sample: ' . $title . ' (' . $approval . ')');
        fv_send_json(['ok' => true]);
    }
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid sample ID.');
    $db->prepare('DELETE FROM samples_production WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
