<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $profile = $db->query('SELECT full_name, profession, institution, batch, platform_name, tagline, avatar_path FROM designer_profile WHERE id = 1')->fetch();
    $collections = $db->query('SELECT id, title, season, year, category, status, is_sample, updated_at FROM collections ORDER BY updated_at DESC LIMIT 6')->fetchAll();
    $designs = $db->query('SELECT id, style_code, title, category, status, primary_color, secondary_color, version_number, is_sample, updated_at FROM garment_designs ORDER BY updated_at DESC LIMIT 6')->fetchAll();
    $illustrations = $db->query('SELECT id, title, category, croquis_type, thumbnail_path, is_sample, updated_at FROM illustrations ORDER BY updated_at DESC LIMIT 6')->fetchAll();
    $tasks = $db->query("SELECT * FROM tasks_deadlines ORDER BY FIELD(status,'In Progress','Pending','Completed'), due_date IS NULL, due_date ASC, id DESC")->fetchAll();
    $activity = $db->query('SELECT * FROM activity_log ORDER BY created_at DESC, id DESC LIMIT 12')->fetchAll();

    // Real DB counts only
    $counts = [
        'collections' => (int)$db->query('SELECT COUNT(*) FROM collections')->fetchColumn(),
        'designs' => (int)$db->query('SELECT COUNT(*) FROM garment_designs')->fetchColumn(),
        'jewellery' => (int)$db->query('SELECT COUNT(*) FROM jewellery_designs')->fetchColumn(),
        'illustrations' => (int)$db->query('SELECT COUNT(*) FROM illustrations')->fetchColumn(),
        'fabrics' => (int)$db->query('SELECT COUNT(*) FROM fabrics')->fetchColumn(),
        'tech_packs' => (int)$db->query('SELECT COUNT(*) FROM tech_packs')->fetchColumn(),
        'orders_active' => (int)$db->query("SELECT COUNT(*) FROM client_orders WHERE order_status != 'Delivered'")->fetchColumn(),
        'pending_tasks' => (int)$db->query("SELECT COUNT(*) FROM tasks_deadlines WHERE status != 'Completed'")->fetchColumn(),
    ];

    // Real notifications derived from DB records
    $notifications = [];
    $upcoming = $db->query("SELECT id, title, task_type, due_date, module FROM tasks_deadlines WHERE status != 'Completed' AND due_date IS NOT NULL AND due_date <= DATE_ADD(CURDATE(), INTERVAL 14 DAY) ORDER BY due_date ASC LIMIT 5")->fetchAll();
    foreach ($upcoming as $u) {
        $notifications[] = [
            'type' => $u['task_type'] === 'deadline' ? 'Deadline' : 'Task',
            'title' => $u['title'],
            'meta' => 'Due ' . $u['due_date'] . ' · ' . $u['module'],
            'route' => 'dashboard',
        ];
    }
    $lowStock = $db->query('SELECT id, name, stock_meters FROM fabrics WHERE stock_meters > 0 AND stock_meters <= 8 ORDER BY stock_meters ASC LIMIT 4')->fetchAll();
    foreach ($lowStock as $f) {
        $notifications[] = [
            'type' => 'Low Fabric Stock',
            'title' => $f['name'],
            'meta' => $f['stock_meters'] . ' m remaining',
            'route' => 'fabrics',
        ];
    }
    $pendingSamples = $db->query("SELECT id, title, approval_status FROM samples_production WHERE approval_status != 'Approved' ORDER BY updated_at DESC LIMIT 3")->fetchAll();
    foreach ($pendingSamples as $s) {
        $notifications[] = [
            'type' => 'Sample',
            'title' => $s['title'],
            'meta' => 'Status: ' . $s['approval_status'],
            'route' => 'production',
        ];
    }

    fv_send_json([
        'ok' => true,
        'profile' => $profile,
        'counts' => $counts,
        'collections' => $collections,
        'designs' => $designs,
        'illustrations' => $illustrations,
        'tasks' => $tasks,
        'activity' => $activity,
        'notifications' => $notifications,
    ]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    $title = fv_str($data['title'] ?? '', 200);
    if ($title === '') fv_error('Task title is required.');
    $taskType = fv_enum($data, 'task_type', ['task', 'deadline'], 'task');
    $module = fv_str($data['module'] ?? 'General', 80);
    $dueDate = !empty($data['due_date']) ? fv_str($data['due_date'], 20) : null;
    $priority = fv_enum($data, 'priority', ['Low', 'Medium', 'High'], 'Medium');
    $status = fv_enum($data, 'status', ['Pending', 'In Progress', 'Completed'], 'Pending');
    $notes = fv_text($data['notes'] ?? '', 2000);

    $stmt = $db->prepare('INSERT INTO tasks_deadlines (title, task_type, module, due_date, priority, status, notes, is_sample) VALUES (?, ?, ?, ?, ?, ?, ?, 0)');
    $stmt->execute([$title, $taskType, $module, $dueDate, $priority, $status, $notes]);
    $id = (int)$db->lastInsertId();
    fv_log_activity($db, 'Dashboard', 'create', 'Added ' . $taskType . ': ' . $title);
    fv_send_json(['ok' => true, 'id' => $id], 201);
}

if ($method === 'PUT') {
    $id = fv_int($data['id'] ?? 0);
    if ($id <= 0) fv_error('Invalid task ID.');
    $status = in_array($data['status'] ?? '', ['Pending', 'In Progress', 'Completed'], true) ? $data['status'] : null;
    if ($status !== null && count($data) <= 3) {
        $stmt = $db->prepare('UPDATE tasks_deadlines SET status = ? WHERE id = ?');
        $stmt->execute([$status, $id]);
        fv_log_activity($db, 'Dashboard', 'update', 'Marked task #' . $id . ' as ' . $status);
        fv_send_json(['ok' => true]);
    }
    $title = fv_str($data['title'] ?? '', 200);
    if ($title === '') fv_error('Task title is required.');
    $taskType = fv_enum($data, 'task_type', ['task', 'deadline'], 'task');
    $module = fv_str($data['module'] ?? 'General', 80);
    $dueDate = !empty($data['due_date']) ? fv_str($data['due_date'], 20) : null;
    $priority = fv_enum($data, 'priority', ['Low', 'Medium', 'High'], 'Medium');
    $statusVal = $status ?: 'Pending';
    $notes = fv_text($data['notes'] ?? '', 2000);
    $stmt = $db->prepare('UPDATE tasks_deadlines SET title=?, task_type=?, module=?, due_date=?, priority=?, status=?, notes=?, is_sample=0 WHERE id=?');
    $stmt->execute([$title, $taskType, $module, $dueDate, $priority, $statusVal, $notes, $id]);
    fv_send_json(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = fv_int($_GET['id'] ?? ($data['id'] ?? 0));
    if ($id <= 0) fv_error('Invalid task ID.');
    $stmt = $db->prepare('DELETE FROM tasks_deadlines WHERE id = ?');
    $stmt->execute([$id]);
    fv_log_activity($db, 'Dashboard', 'delete', 'Removed task #' . $id);
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
