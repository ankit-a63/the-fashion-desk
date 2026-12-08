<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $cols = $db->query('SELECT * FROM collections ORDER BY is_sample ASC, updated_at DESC, id DESC')->fetchAll();
    $designs = $db->query('SELECT id, style_code, title, category, collection_id, status, primary_color FROM garment_designs')->fetchAll();
    $illus = $db->query('SELECT id, title, category, collection_id, thumbnail_path FROM illustrations')->fetchAll();

    $dMap = [];
    foreach ($designs as $d) $dMap[(int)$d['collection_id']][] = $d;
    $iMap = [];
    foreach ($illus as $i) $iMap[(int)$i['collection_id']][] = $i;

    foreach ($cols as &$c) {
        $cid = (int)$c['id'];
        $c['designs'] = $dMap[$cid] ?? [];
        $c['illustrations'] = $iMap[$cid] ?? [];
        $c['history'] = json_decode($c['history_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'collections' => $cols]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 160);
    if ($title === '') fv_error('Collection title is required.');
    $status = fv_enum($data, 'status', ['Concept','In Design','Sampling','Completed','Archived'], 'Concept');
    $history = [['date' => date('Y-m-d H:i'), 'event' => 'Collection created (' . $status . ')']];

    $stmt = $db->prepare('INSERT INTO collections (title, season, year, category, status, description, moodboard_notes, cover_image, history_json, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $title,
        fv_str($data['season'] ?? 'Autumn / Winter', 80),
        fv_str($data['year'] ?? date('Y'), 16),
        fv_str($data['category'] ?? 'Ethnic', 80),
        $status,
        fv_text($data['description'] ?? '', 4000),
        fv_text($data['moodboard_notes'] ?? '', 4000),
        fv_str($data['cover_image'] ?? '', 255),
        json_encode($history, JSON_UNESCAPED_UNICODE),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Collections', 'create', 'Created collection: ' . $title);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    $title = fv_str($data['title'] ?? '', 160);
    if ($id <= 0 || $title === '') fv_error('Collection ID and title are required.');
    $curStmt = $db->prepare('SELECT history_json, status FROM collections WHERE id = ?');
    $curStmt->execute([$id]);
    $cur = $curStmt->fetch();
    $history = json_decode($cur['history_json'] ?? '[]', true) ?: [];
    $status = fv_enum($data, 'status', ['Concept','In Design','Sampling','Completed','Archived'], 'Concept');
    $history[] = ['date' => date('Y-m-d H:i'), 'event' => 'Updated collection (' . $status . ')'];

    $stmt = $db->prepare('UPDATE collections SET title=?, season=?, year=?, category=?, status=?, description=?, moodboard_notes=?, cover_image=?, history_json=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $title,
        fv_str($data['season'] ?? 'Autumn / Winter', 80),
        fv_str($data['year'] ?? date('Y'), 16),
        fv_str($data['category'] ?? 'Ethnic', 80),
        $status,
        fv_text($data['description'] ?? '', 4000),
        fv_text($data['moodboard_notes'] ?? '', 4000),
        fv_str($data['cover_image'] ?? '', 255),
        json_encode($history, JSON_UNESCAPED_UNICODE),
        $id,
    ]);
    fv_log_activity($db, 'Collections', 'update', 'Updated collection: ' . $title);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    $db->prepare('DELETE FROM collections WHERE id = ?')->execute([$id]);
    fv_log_activity($db, 'Collections', 'delete', 'Deleted collection #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
