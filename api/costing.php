<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $db->query('SELECT * FROM costing_sheets ORDER BY is_sample ASC, updated_at DESC, id DESC')->fetchAll();
    fv_send_json(['ok' => true, 'costings' => $rows]);
}

$data = fv_read_json_body();

if ($method === 'POST' || $method === 'PUT') {
    $title = fv_str($data['title'] ?? '', 180);
    if ($title === '') fv_error('Costing sheet title is required.');

    $meters = fv_num($data['fabric_meters'] ?? 0, 0, 0);
    $rate = fv_num($data['fabric_rate'] ?? 0, 0, 0);
    $fabricCost = round($meters * $rate, 2);
    $stitching = fv_num($data['stitching_cost'] ?? 0, 0, 0);
    $embroidery = fv_num($data['embroidery_cost'] ?? 0, 0, 0);
    $labour = fv_num($data['labour_cost'] ?? 0, 0, 0);
    $accessories = fv_num($data['accessories_cost'] ?? 0, 0, 0);
    $packaging = fv_num($data['packaging_cost'] ?? 0, 0, 0);
    $overhead = fv_num($data['overhead_cost'] ?? 0, 0, 0);
    $total = round($fabricCost + $stitching + $embroidery + $labour + $accessories + $packaging + $overhead, 2);
    $selling = fv_num($data['selling_price'] ?? 0, 0, 0);
    $profit = round($selling - $total, 2);
    $margin = $selling > 0 ? round(($profit / $selling) * 100, 2) : 0.0;

    if ($method === 'POST') {
        $stmt = $db->prepare('INSERT INTO costing_sheets (title, style_number, fabric_meters, fabric_rate, fabric_cost, stitching_cost, embroidery_cost, labour_cost, accessories_cost, packaging_cost, overhead_cost, total_cost, selling_price, profit_amount, margin_percent, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
        $stmt->execute([
            $title, fv_str($data['style_number'] ?? '', 60),
            $meters, $rate, $fabricCost, $stitching, $embroidery, $labour, $accessories, $packaging, $overhead,
            $total, $selling, $profit, $margin, fv_text($data['notes'] ?? '', 3000)
        ]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Costing & Budget', 'create', 'Saved costing sheet: ' . $title);
        fv_send_json(['ok' => true, 'id' => $id, 'total_cost' => $total, 'profit_amount' => $profit, 'margin_percent' => $margin], 201);
    } else {
        $id = fv_int($data['id'] ?? 0);
        if ($id <= 0) fv_error('Invalid costing ID.');
        $stmt = $db->prepare('UPDATE costing_sheets SET title=?, style_number=?, fabric_meters=?, fabric_rate=?, fabric_cost=?, stitching_cost=?, embroidery_cost=?, labour_cost=?, accessories_cost=?, packaging_cost=?, overhead_cost=?, total_cost=?, selling_price=?, profit_amount=?, margin_percent=?, notes=?, is_sample=0 WHERE id=?');
        $stmt->execute([
            $title, fv_str($data['style_number'] ?? '', 60),
            $meters, $rate, $fabricCost, $stitching, $embroidery, $labour, $accessories, $packaging, $overhead,
            $total, $selling, $profit, $margin, fv_text($data['notes'] ?? '', 3000), $id
        ]);
        fv_log_activity($db, 'Costing & Budget', 'update', 'Updated costing sheet: ' . $title);
        fv_send_json(['ok' => true, 'total_cost' => $total, 'profit_amount' => $profit, 'margin_percent' => $margin]);
    }
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid costing ID.');
    $db->prepare('DELETE FROM costing_sheets WHERE id = ?')->execute([$id]);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
