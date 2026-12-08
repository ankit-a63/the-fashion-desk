<?php
require_once __DIR__ . '/config/database.php';

$status = ['ok' => false, 'message' => '', 'tables' => 0];
try {
    $pdo = fv_get_db();
    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    $status = [
        'ok' => true,
        'message' => 'Connected to MariaDB/MySQL database "' . FV_DB_NAME . '" successfully.',
        'tables' => count($tables),
    ];
} catch (Throwable $e) {
    $status = [
        'ok' => false,
        'message' => $e->getMessage(),
        'tables' => 0,
    ];
}
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Setup Check | The Fashion Desk</title>
  <link rel="stylesheet" href="assets/vendor/bootstrap/bootstrap.min.css">
  <link rel="stylesheet" href="assets/vendor/fonts/fonts.css">
  <link rel="stylesheet" href="assets/css/theme.css">
</head>
<body class="p-4">
  <main class="container" style="max-width:720px;">
    <div class="fv-card p-4 p-md-5 mt-4">
      <p class="fv-eyebrow mb-1">THE FASHION DESK SYSTEM DIAGNOSTICS</p>
      <h1 class="fv-serif mb-3">Database &amp; Environment Check</h1>
      <div class="alert <?= $status['ok'] ? 'alert-success' : 'alert-danger' ?>">
        <strong><?= $status['ok'] ? 'Ready:' : 'Action Needed:' ?></strong>
        <?= htmlspecialchars($status['message'], ENT_QUOTES, 'UTF-8') ?>
        <?php if ($status['ok']): ?>
          <div class="small mt-1">Detected <?= (int)$status['tables'] ?> database tables.</div>
        <?php endif; ?>
      </div>
      <ul class="list-group list-group-flush mb-4">
        <li class="list-group-item d-flex justify-content-between bg-transparent">
          <span>PHP Version</span><strong><?= PHP_VERSION ?></strong>
        </li>
        <li class="list-group-item d-flex justify-content-between bg-transparent">
          <span>PDO MySQL Extension</span><strong><?= extension_loaded('pdo_mysql') ? 'Enabled' : 'Missing' ?></strong>
        </li>
        <li class="list-group-item d-flex justify-content-between bg-transparent">
          <span>Fileinfo Extension</span><strong><?= extension_loaded('fileinfo') ? 'Enabled' : 'Missing' ?></strong>
        </li>
        <li class="list-group-item d-flex justify-content-between bg-transparent">
          <span>Uploads Directory Writable</span><strong><?= is_writable(FV_UPLOAD_DIR) ? 'Yes' : 'No' ?></strong>
        </li>
      </ul>
      <a href="index.php" class="btn fv-btn-primary">Open The Fashion Desk</a>
    </div>
  </main>
</body>
</html>
