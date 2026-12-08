<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!empty($_GET['id'])) {
        $stmt = $db->prepare('SELECT * FROM illustrations WHERE id = ?');
        $stmt->execute([fv_int($_GET['id'])]);
        $row = $stmt->fetch();
        if (!$row) fv_error('Illustration not found.', 404);
        fv_send_json(['ok' => true, 'illustration' => $row]);
    }
    $rows = $db->query('SELECT i.id, i.title, i.collection_id, c.title AS collection_title, i.category, i.croquis_type, i.canvas_bg, i.thumbnail_path, i.notes, i.is_sample, i.created_at, i.updated_at FROM illustrations i LEFT JOIN collections c ON c.id = i.collection_id ORDER BY i.updated_at DESC, i.id DESC')->fetchAll();
    fv_send_json(['ok' => true, 'illustrations' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Illustration title is required.');

    $thumbPath = fv_save_thumbnail($data['thumbnail_data_url'] ?? '', $data['thumbnail_path'] ?? '');
    $collectionId = !empty($data['collection_id']) ? fv_int($data['collection_id']) : null;
    $canvasJson = isset($data['canvas_json']) ? (is_string($data['canvas_json']) ? $data['canvas_json'] : json_encode($data['canvas_json'])) : '{}';

    $stmt = $db->prepare('INSERT INTO illustrations (title, collection_id, category, croquis_type, canvas_bg, canvas_json, thumbnail_path, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $title,
        $collectionId,
        fv_str($data['category'] ?? 'Ethnic', 80),
        fv_str($data['croquis_type'] ?? 'female-front', 60),
        fv_str($data['canvas_bg'] ?? 'ivory', 40),
        $canvasJson,
        $thumbPath,
        fv_text($data['notes'] ?? '', 4000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Illustration Studio', 'create', 'Saved illustration: ' . $title);
    fv_send_json(['ok' => true, 'id' => $id, 'thumbnail_path' => $thumbPath], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    if ($id <= 0) fv_error('Invalid illustration ID.');
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Illustration title is required.');

    $thumbPath = fv_save_thumbnail($data['thumbnail_data_url'] ?? '', $data['thumbnail_path'] ?? '');
    $collectionId = !empty($data['collection_id']) ? fv_int($data['collection_id']) : null;
    $canvasJson = isset($data['canvas_json']) ? (is_string($data['canvas_json']) ? $data['canvas_json'] : json_encode($data['canvas_json'])) : '{}';

    $stmt = $db->prepare('UPDATE illustrations SET title=?, collection_id=?, category=?, croquis_type=?, canvas_bg=?, canvas_json=?, thumbnail_path=COALESCE(NULLIF(?,""), thumbnail_path), notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $title,
        $collectionId,
        fv_str($data['category'] ?? 'Ethnic', 80),
        fv_str($data['croquis_type'] ?? 'female-front', 60),
        fv_str($data['canvas_bg'] ?? 'ivory', 40),
        $canvasJson,
        $thumbPath,
        fv_text($data['notes'] ?? '', 4000),
        $id,
    ]);
    fv_log_activity($db, 'Illustration Studio', 'update', 'Updated illustration: ' . $title);
    fv_send_json(['ok' => true, 'id' => $id, 'thumbnail_path' => $thumbPath]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid illustration ID.');
    $stmt = $db->prepare('DELETE FROM illustrations WHERE id = ?');
    $stmt->execute([$id]);
    fv_log_activity($db, 'Illustration Studio', 'delete', 'Deleted illustration #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);

function fv_save_thumbnail(string $dataUrl, string $existingPath = ''): string {
    if ($dataUrl === '') return fv_str($existingPath, 255);
    if (!preg_match('/^data:image\/(png|jpeg|jpg);base64,(.+)$/', $dataUrl, $m)) {
        return fv_str($existingPath, 255);
    }
    $ext = $m[1] === 'jpeg' ? 'jpg' : $m[1];
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) > FV_MAX_UPLOAD_BYTES) {
        return fv_str($existingPath, 255);
    }
    $dir = FV_UPLOAD_DIR . DIRECTORY_SEPARATOR . 'illustrations';
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $name = 'illus_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    file_put_contents($dir . DIRECTORY_SEPARATOR . $name, $bin);
    return 'uploads/illustrations/' . $name;
}
