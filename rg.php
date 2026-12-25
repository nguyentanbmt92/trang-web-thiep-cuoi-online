<?php
/* =====================================================================
   RÚT GỌN LINK BẰNG TÊN MIỀN RIÊNG  (vd: thiepcuoitan.io.vn/abc123)
   Chạy trên hosting PHP (Tenten, cPanel…). Không cần cơ sở dữ liệu:
   mỗi link ngắn được lưu thành 1 file nhỏ trong thư mục data/ (đã khoá, khách không xem được).
   Chỉ nhận link thiệp của chính website này (thiep.html?…), không cho rút gọn link lạ.
   ===================================================================== */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($a, $code = 200) { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['error' => 'Chỉ nhận yêu cầu POST'], 405);
$url = trim($_POST['url'] ?? '');
if ($url === '' || strlen($url) > 60000) out(['error' => 'Link không hợp lệ'], 400);

// chỉ nhận link thiệp của chính website này
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$u = parse_url($url);
$uh = strtolower($u['host'] ?? '');
$same = $uh === $host || 'www.' . $uh === $host || $uh === 'www.' . $host;
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');   // thư mục cài web ('' nếu ở gốc)
$path = $u['path'] ?? '';
if (!$same || !preg_match('#/thiep\.html$#', $path) || empty($u['query'])) out(['error' => 'Chỉ rút gọn được link thiệp của website này'], 400);
$rel = ltrim(substr($path, strlen($base)), '/') . '?' . $u['query'] . (isset($u['fragment']) ? '#' . $u['fragment'] : '');

$dir = __DIR__ . '/data';
foreach (['', '/c', '/h', '/rl'] as $d) if (!is_dir($dir . $d)) @mkdir($dir . $d, 0755, true);
if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
if (!is_writable($dir . '/c')) out(['error' => 'Hosting chưa cho ghi vào thư mục data'], 500);

// chống lạm dụng: tối đa 300 link / giờ cho mỗi địa chỉ IP
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'tn');
$rl = $dir . '/rl/' . substr($ip, 0, 24); $now = time(); $hits = [];
if (is_file($rl)) $hits = array_filter(array_map('intval', explode(',', (string)@file_get_contents($rl))), fn($t) => $t > $now - 3600);
if (count($hits) >= 300) out(['error' => 'Bạn tạo quá nhiều link, vui lòng thử lại sau ít phút'], 429);
$hits[] = $now; @file_put_contents($rl, implode(',', $hits), LOCK_EX);

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'https' : 'http';
$mk = fn($c) => $scheme . '://' . ($_SERVER['HTTP_HOST'] ?? $host) . $base . '/' . $c;

// cùng 1 link → trả lại đúng mã cũ
$hf = $dir . '/h/' . sha1($rel);
if (is_file($hf)) { $c = trim((string)@file_get_contents($hf)); if ($c !== '' && is_file($dir . '/c/' . $c)) out(['short' => $mk($c), 'code' => $c]); }

$abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';  // bỏ các chữ dễ nhầm (l, 1, o, 0, O, I)
for ($len = 6, $try = 0; $try < 40; $try++) {
  if ($try === 20) $len = 7;
  $c = ''; for ($i = 0; $i < $len; $i++) $c .= $abc[random_int(0, strlen($abc) - 1)];
  $f = $dir . '/c/' . $c;
  $h = @fopen($f, 'x');           // 'x' = chỉ tạo nếu chưa có → không bao giờ ghi đè mã của người khác
  if ($h) { fwrite($h, $rel); fclose($h); @file_put_contents($hf, $c); out(['short' => $mk($c), 'code' => $c]); }
}
out(['error' => 'Không tạo được mã, vui lòng thử lại'], 500);
