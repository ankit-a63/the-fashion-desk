<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();
$method = $_SERVER['REQUEST_METHOD'];

$tables = [
    'designer_profile', 'collections', 'tasks_deadlines', 'trend_boards', 'trend_items',
    'illustrations', 'fabrics', 'garment_designs', 'jewellery_designs', 'color_palettes', 'patterns',
    'measurements', 'patterns_making', 'tech_packs', 'costing_sheets',
    'samples_production', 'clients', 'client_orders', 'lookbooks'
];

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'files';
    if ($action === 'export') {
        $bundle = ['app' => 'The Fashion Desk', 'exported_at' => date('c'), 'tables' => []];
        foreach ($tables as $t) {
            $bundle['tables'][$t] = $db->query("SELECT * FROM `$t`")->fetchAll();
        }
        fv_log_activity($db, 'Backup', 'export', 'Exported complete workspace JSON backup');
        fv_send_json(['ok' => true, 'backup' => $bundle]);
    }

    // List uploaded files across uploads/*
    $files = [];
    $base = FV_UPLOAD_DIR;
    if (is_dir($base)) {
        $folders = ['trends', 'fabrics', 'patterns', 'illustrations', 'profile'];
        foreach ($folders as $f) {
            $dir = $base . DIRECTORY_SEPARATOR . $f;
            if (!is_dir($dir)) continue;
            foreach (scandir($dir) as $entry) {
                if ($entry === '.' || $entry === '..' || $entry === '.htaccess') continue;
                $full = $dir . DIRECTORY_SEPARATOR . $entry;
                if (is_file($full)) {
                    $files[] = [
                        'folder' => $f,
                        'name' => $entry,
                        'path' => 'uploads/' . $f . '/' . $entry,
                        'size' => filesize($full),
                        'modified' => date('Y-m-d H:i', filemtime($full)),
                    ];
                }
            }
        }
    }
    fv_send_json(['ok' => true, 'files' => $files]);
}

$data = fv_read_json_body();

if ($method === 'POST') {
    // Import workspace JSON backup safely
    $backup = $data['backup'] ?? null;
    if (!is_array($backup) || !in_array($backup['app'] ?? '', ['The Fashion Desk', 'FASHIONVERSE'], true) || !is_array($backup['tables'] ?? null)) {
        fv_error('Invalid The Fashion Desk backup JSON structure.');
    }

    $importedCounts = [];
    $db->beginTransaction();
    try {
        $db->exec('SET FOREIGN_KEY_CHECKS = 0');
        foreach ($tables as $t) {
            if (!isset($backup['tables'][$t]) || !is_array($backup['tables'][$t])) continue;
            $rows = $backup['tables'][$t];
            $db->exec("DELETE FROM `$t`");
            if (count($rows) === 0) {
                $importedCounts[$t] = 0;
                continue;
            }
            $cols = array_keys($rows[0]);
            $colList = implode(',', array_map(fn($c) => '`' . preg_replace('/[^a-zA-Z0-9_]/', '', $c) . '`', $cols));
            $placeholders = implode(',', array_fill(0, count($cols), '?'));
            $stmt = $db->prepare("INSERT INTO `$t` ($colList) VALUES ($placeholders)");
            foreach ($rows as $row) {
                $vals = [];
                foreach ($cols as $c) $vals[] = $row[$c] ?? null;
                $stmt->execute($vals);
            }
            $importedCounts[$t] = count($rows);
        }
        $db->exec('SET FOREIGN_KEY_CHECKS = 1');
        $db->commit();
        fv_log_activity($db, 'Backup', 'import', 'Restored workspace backup');
        fv_send_json(['ok' => true, 'imported' => $importedCounts]);
    } catch (Throwable $e) {
        $db->rollBack();
        $db->exec('SET FOREIGN_KEY_CHECKS = 1');
        fv_error('Import failed: ' . $e->getMessage(), 500);
    }
}

if ($method === 'DELETE') {
    $rel = fv_str($data['path'] ?? ($_GET['path'] ?? ''), 255);
    if (!preg_match('#^uploads/(trends|fabrics|patterns|illustrations|profile)/[a-zA-Z0-9._-]+$#', $rel)) {
        fv_error('Invalid file path.');
    }
    $full = FV_ROOT_DIR . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $rel);
    if (is_file($full)) {
        unlink($full);
        fv_log_activity($db, 'Files', 'delete', 'Deleted file ' . $rel);
    }
    fv_send_json(['ok' => true]);
}

fv_error('Method not allowed', 405);
