<?php
/* Mở link ngắn: thiepcuoitan.io.vn/abc123 → chuyển thẳng tới thiệp (file .htaccess chuyển yêu cầu về đây) */
$c = $_GET['c'] ?? '';
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
$f = __DIR__ . '/data/c/' . $c;
if (preg_match('/^[A-Za-z0-9]{4,12}$/', $c) && is_file($f)) {
  $rel = (string)@file_get_contents($f);
  if ($rel !== '' && preg_match('#^[\w\-/]*thiep\.html\?#', $rel)) {
    header('Cache-Control: no-store');
    header('Location: ' . $base . '/' . $rel, true, 302);
    exit;
  }
}
http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
?><!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Không tìm thấy thiệp</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#faf6f1;color:#4a3a34;text-align:center;padding:24px}h1{font-weight:500;font-size:22px}a{color:#8f2a40}</style></head>
<body><div><h1>Không tìm thấy thiệp</h1><p>Link này không đúng hoặc đã bị xoá. Bạn kiểm tra lại link nhé.</p><p><a href="<?= htmlspecialchars($base . '/') ?>">Về trang tạo thiệp</a></p></div></body></html>
