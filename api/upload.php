<?php
require_once __DIR__ . '/bootstrap.php';

$db = fv_init_api();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fv_error('Method not allowed', 405);
}

$folder = fv_str($_POST['folder'] ?? 'trends', 40);
$allowedFolders = ['trends', 'fabrics', 'patterns', 'illustrations', 'profile'];
if (!in_array($folder, $allowedFolders, true)) {
    fv_error('Invalid upload category.');
}

$targetDir = FV_UPLOAD_DIR . DIRECTORY_SEPARATOR . $folder;
if (!is_dir($targetDir)) {
    mkdir($targetDir, 0755, true);
}

// Support base64 PNG/JPG uploads (used by Illustration Studio thumbnails)
if (!empty($_POST['data_url'])) {
    $dataUrl = (string)$_POST['data_url'];
    if (!preg_match('/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/', $dataUrl, $matches)) {
        fv_error('Invalid image data format.');
    }
    $ext = $matches[1] === 'jpeg' ? 'jpg' : $matches[1];
    $binary = base64_decode($matches[2], true);
    if ($binary === false || strlen($binary) > FV_MAX_UPLOAD_BYTES) {
        fv_error('Image exceeds size limit or is corrupted.');
    }
    $filename = $folder . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $dest = $targetDir . DIRECTORY_SEPARATOR . $filename;
    if (file_put_contents($dest, $binary) === false) {
        fv_error('Failed to store uploaded image.', 500);
    }
    $relPath = 'uploads/' . $folder . '/' . $filename;
    fv_send_json(['ok' => true, 'path' => $relPath, 'filename' => $filename]);
}

if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    fv_error('No valid file uploaded.');
}

$file = $_FILES['file'];
if ($file['size'] > FV_MAX_UPLOAD_BYTES) {
    fv_error('File exceeds 5 MB limit.');
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
$mimeMap = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
    'image/svg+xml' => 'svg',
];

if (!isset($mimeMap[$mime])) {
    fv_error('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, SVG.');
}

$ext = $mimeMap[$mime];
// Sanitize SVG uploads by rejecting <script> tags
if ($ext === 'svg') {
    $svgContent = file_get_contents($file['tmp_name']);
    if ($svgContent === false || preg_match('/<script\b|on\w+\s*=/i', $svgContent)) {
        fv_error('SVG contains disallowed scripting attributes.');
    }
}

$filename = $folder . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
$dest = $targetDir . DIRECTORY_SEPARATOR . $filename;
if (!move_uploaded_file($file['tmp_name'], $dest)) {
    fv_error('Failed to save uploaded file.', 500);
}

$relPath = 'uploads/' . $folder . '/' . $filename;
fv_log_activity($db, 'Media', 'upload', 'Uploaded file ' . $filename, $relPath);
fv_send_json(['ok' => true, 'path' => $relPath, 'filename' => $filename]);
