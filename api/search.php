<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$q = fv_str($_GET['q'] ?? '', 120);
if (mb_strlen($q) < 1) {
    fv_send_json(['ok' => true, 'results' => []]);
}

$like = '%' . $q . '%';
$results = [];

$queries = [
    ['sql' => 'SELECT id, title, category AS subtitle FROM collections WHERE title LIKE ? OR season LIKE ? LIMIT 5', 'module' => 'collections', 'label' => 'Collection'],
    ['sql' => 'SELECT id, title, CONCAT(style_code, " · ", category) AS subtitle FROM garment_designs WHERE title LIKE ? OR style_code LIKE ? OR category LIKE ? LIMIT 5', 'module' => 'garments', 'label' => 'Garment Design', 'params' => 3],
    ['sql' => 'SELECT id, title, CONCAT(style_code, " · ", category, " (", body_part, ")") AS subtitle FROM jewellery_designs WHERE title LIKE ? OR style_code LIKE ? OR category LIKE ? LIMIT 5', 'module' => 'jewellery', 'label' => 'Jewellery Design', 'params' => 3],
    ['sql' => 'SELECT id, title, category AS subtitle FROM illustrations WHERE title LIKE ? OR category LIKE ? LIMIT 5', 'module' => 'illustrations', 'label' => 'Illustration'],
    ['sql' => 'SELECT id, name AS title, CONCAT(category, " · ", composition) AS subtitle FROM fabrics WHERE name LIKE ? OR category LIKE ? OR supplier_name LIKE ? LIMIT 5', 'module' => 'fabrics', 'label' => 'Fabric', 'params' => 3],
    ['sql' => 'SELECT id, title, CONCAT(category, " · ", season) AS subtitle FROM trend_boards WHERE title LIKE ? OR category LIKE ? LIMIT 5', 'module' => 'trends', 'label' => 'Trend Board'],
    ['sql' => 'SELECT id, garment_name AS title, style_number AS subtitle FROM tech_packs WHERE garment_name LIKE ? OR style_number LIKE ? LIMIT 5', 'module' => 'techpacks', 'label' => 'Tech Pack'],
    ['sql' => 'SELECT id, full_name AS title, phone AS subtitle FROM clients WHERE full_name LIKE ? OR phone LIKE ? LIMIT 5', 'module' => 'clients', 'label' => 'Client'],
    ['sql' => 'SELECT id, title, order_number AS subtitle FROM client_orders WHERE title LIKE ? OR order_number LIKE ? LIMIT 5', 'module' => 'clients', 'label' => 'Order'],
    ['sql' => 'SELECT id, title, style_number AS subtitle FROM costing_sheets WHERE title LIKE ? OR style_number LIKE ? LIMIT 5', 'module' => 'costing', 'label' => 'Costing'],
];

foreach ($queries as $item) {
    $count = $item['params'] ?? 2;
    $params = array_fill(0, $count, $like);
    $stmt = $db->prepare($item['sql']);
    $stmt->execute($params);
    foreach ($stmt->fetchAll() as $row) {
        $results[] = [
            'id' => (int)$row['id'],
            'title' => $row['title'],
            'subtitle' => $row['subtitle'] ?: $item['label'],
            'type' => $item['label'],
            'route' => $item['module'],
        ];
    }
}

fv_send_json(['ok' => true, 'results' => $results]);
