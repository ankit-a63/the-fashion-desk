<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $boards = $db->query('SELECT * FROM trend_boards ORDER BY created_at DESC, id DESC')->fetchAll();
    $items = $db->query('SELECT * FROM trend_items ORDER BY created_at DESC, id DESC')->fetchAll();
    $grouped = [];
    foreach ($items as $it) {
        $grouped[(int)$it['board_id']][] = $it;
    }
    foreach ($boards as &$b) {
        $b['items'] = $grouped[(int)$b['id']] ?? [];
    }
    fv_send_json(['ok' => true, 'boards' => $boards]);
}

$data = fv_read_json_body();
$entity = fv_str($data['entity'] ?? ($_GET['entity'] ?? 'board'), 20);

if ($method === 'POST') {
    if ($entity === 'item') {
        $boardId = fv_int($data['board_id'] ?? 0);
        $title = fv_str($data['title'] ?? '', 160);
        $imageUrl = fv_str($data['image_url'] ?? '', 500);
        if ($boardId <= 0 || $title === '' || $imageUrl === '') {
            fv_error('Board, title, and image URL/upload are required.');
        }
        $stmt = $db->prepare('INSERT INTO trend_items (board_id, title, image_url, source_note, tags, color_notes) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $boardId,
            $title,
            $imageUrl,
            fv_str($data['source_note'] ?? '', 255),
            fv_str($data['tags'] ?? '', 255),
            fv_str($data['color_notes'] ?? '', 255),
        ]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Trend Research', 'create', 'Added inspiration: ' . $title);
        fv_send_json(['ok' => true, 'id' => $id], 201);
    }

    $title = fv_str($data['title'] ?? '', 160);
    if ($title === '') fv_error('Moodboard title is required.');
    $allowedCats = ['Bridal','Ethnic','Western','Casual','Formal','Streetwear'];
    $category = fv_enum($data, 'category', $allowedCats, 'Ethnic');
    $stmt = $db->prepare('INSERT INTO trend_boards (title, category, season, project_name, notes, is_sample) VALUES (?, ?, ?, ?, ?, 0)');
    $stmt->execute([
        $title,
        $category,
        fv_str($data['season'] ?? '2026', 80),
        fv_str($data['project_name'] ?? '', 160),
        fv_text($data['notes'] ?? '', 4000),
    ]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Trend Research', 'create', 'Created moodboard: ' . $title);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    if ($id <= 0) fv_error('Invalid ID.');
    $title = fv_str($data['title'] ?? '', 160);
    if ($title === '') fv_error('Title is required.');
    $allowedCats = ['Bridal','Ethnic','Western','Casual','Formal','Streetwear'];
    $category = fv_enum($data, 'category', $allowedCats, 'Ethnic');
    $stmt = $db->prepare('UPDATE trend_boards SET title=?, category=?, season=?, project_name=?, notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([
        $title,
        $category,
        fv_str($data['season'] ?? '2026', 80),
        fv_str($data['project_name'] ?? '', 160),
        fv_text($data['notes'] ?? '', 4000),
        $id,
    ]);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    if ($entity === 'item') {
        $stmt = $db->prepare('DELETE FROM trend_items WHERE id = ?');
        $stmt->execute([$id]);
    } else {
        $stmt = $db->prepare('DELETE FROM trend_boards WHERE id = ?');
        $stmt->execute([$id]);
    }
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
