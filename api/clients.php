<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $clients = $db->query('SELECT c.*, m.profile_name AS measurement_name FROM clients c LEFT JOIN measurements m ON m.id = c.measurement_id ORDER BY c.id DESC')->fetchAll();
    $orders = $db->query('SELECT o.*, c.full_name AS client_name, c.phone AS client_phone, c.email AS client_email, c.address AS client_address FROM client_orders o JOIN clients c ON c.id = o.client_id ORDER BY o.updated_at DESC, o.id DESC')->fetchAll();
    foreach ($orders as &$o) {
        $o['payment_history'] = json_decode($o['payment_history_json'] ?: '[]', true) ?: [];
    }
    fv_send_json(['ok' => true, 'clients' => $clients, 'orders' => $orders]);
}

$data = fv_read_json_body();
$entity = fv_str($data['entity'] ?? ($_GET['entity'] ?? 'client'), 20);

if ($method === 'POST' || $method === 'PUT') {
    if ($entity === 'order') {
        $clientId = fv_int($data['client_id'] ?? 0);
        $title = fv_str($data['title'] ?? '', 180);
        if ($clientId <= 0 || $title === '') fv_error('Client and order title are required.');
        $allowedStatus = ['Inquiry','Design Confirmed','In Sampling','In Stitching','Fitting','Ready','Delivered'];
        $status = fv_enum($data, 'order_status', $allowedStatus, 'Design Confirmed');
        $total = fv_num($data['total_amount'] ?? 0, 0, 0);
        $advance = fv_num($data['advance_paid'] ?? 0, 0, 0);
        $balance = max(0, round($total - $advance, 2));
        $payStatus = $total > 0 && $balance <= 0 ? 'Paid' : ($advance > 0 ? 'Partial' : 'Unpaid');
        $due = !empty($data['delivery_date']) ? fv_str($data['delivery_date'], 20) : null;
        $orderNo = fv_str($data['order_number'] ?? ('ORD-' . date('ymd') . '-' . random_int(100, 999)), 60);
        $payHistory = json_encode($data['payment_history'] ?? ($advance > 0 ? [['date' => date('Y-m-d'), 'amount' => $advance, 'note' => 'Advance recorded']] : []), JSON_UNESCAPED_UNICODE);

        if ($method === 'POST') {
            $stmt = $db->prepare('INSERT INTO client_orders (order_number, client_id, title, custom_request, order_status, delivery_date, total_amount, advance_paid, balance_due, payment_status, payment_history_json, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)');
            $stmt->execute([
                $orderNo, $clientId, $title, fv_text($data['custom_request'] ?? '', 4000),
                $status, $due, $total, $advance, $balance, $payStatus, $payHistory, fv_text($data['notes'] ?? '', 3000)
            ]);
            $id = (int)$db->lastInsertId();
            fv_log_activity($db, 'Client & Orders', 'create', 'Created order ' . $orderNo . ' · ' . $title);
            fv_send_json(['ok' => true, 'id' => $id, 'order_number' => $orderNo], 201);
        } else {
            $id = fv_int($data['id'] ?? 0);
            if ($id <= 0) fv_error('Invalid order ID.');
            $stmt = $db->prepare('UPDATE client_orders SET order_number=?, client_id=?, title=?, custom_request=?, order_status=?, delivery_date=?, total_amount=?, advance_paid=?, balance_due=?, payment_status=?, payment_history_json=?, notes=?, is_sample=0 WHERE id=?');
            $stmt->execute([
                $orderNo, $clientId, $title, fv_text($data['custom_request'] ?? '', 4000),
                $status, $due, $total, $advance, $balance, $payStatus, $payHistory, fv_text($data['notes'] ?? '', 3000), $id
            ]);
            fv_log_activity($db, 'Client & Orders', 'update', 'Updated order ' . $orderNo . ' (' . $status . ')');
            fv_send_json(['ok' => true]);
        }
    }

    // Client CRUD
    $name = fv_str($data['full_name'] ?? '', 140);
    if ($name === '') fv_error('Client name is required.');
    $measId = !empty($data['measurement_id']) ? fv_int($data['measurement_id']) : null;
    if ($method === 'POST') {
        $stmt = $db->prepare('INSERT INTO clients (full_name, phone, email, address, measurement_id, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, 0)');
        $stmt->execute([$name, fv_str($data['phone'] ?? '', 60), fv_str($data['email'] ?? '', 160), fv_text($data['address'] ?? '', 1000), $measId, fv_text($data['notes'] ?? '', 2000)]);
        $id = (int)$db->lastInsertId();
        fv_log_activity($db, 'Client & Orders', 'create', 'Added client: ' . $name);
        fv_send_json(['ok' => true, 'id' => $id], 201);
    } else {
        $id = fv_int($data['id'] ?? 0);
        if ($id <= 0) fv_error('Invalid client ID.');
        $stmt = $db->prepare('UPDATE clients SET full_name=?, phone=?, email=?, address=?, measurement_id=?, notes=?, is_sample=0 WHERE id=?');
        $stmt->execute([$name, fv_str($data['phone'] ?? '', 60), fv_str($data['email'] ?? '', 160), fv_text($data['address'] ?? '', 1000), $measId, fv_text($data['notes'] ?? '', 2000), $id]);
        fv_send_json(['ok' => true]);
    }
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid ID.');
    if ($entity === 'order') {
        $db->prepare('DELETE FROM client_orders WHERE id = ?')->execute([$id]);
    } else {
        $db->prepare('DELETE FROM clients WHERE id = ?')->execute([$id]);
    }
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
