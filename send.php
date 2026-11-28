<?php
/**
 * Обработчик заявок для DOCTOR FROST 30 (doctorfrost30.ru)
 * Отправляет заявки с сайта напрямую в бота мессенджера MAX.
 */

header('Content-Type: application/json; charset=utf-8');

/* =====================================================================
   НАСТРОЙКИ БОТА MAX
   ===================================================================== */
$MAX_BOT_TOKEN = 'f9LHodD0cOJyAG9pGMgj8FXCa-hJyaLHMKHY6VQJOUGBLJdlgmvmq8pjELQsvQOGX_IvCjE8Q_zGQAYcA97D';
$MAX_USER_ID   = 'ВСТАВЬТЕ_ВАШ_USER_ID'; // Сюда впишите цифры, которые покажет ?get_id=1
$MAX_CHAT_ID   = '';                      // Опционально: chat_id, если слать в групповой чат
$BACKUP_EMAIL  = '';                      // Опционально: резервная копия на почту
/* ===================================================================== */

// Вспомогательный режим: узнать user_id последнего написавшего боту человека
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['get_id'])) {
    if (strpos($MAX_USER_ID, 'ВСТАВЬТЕ') === false && !empty($MAX_USER_ID)) {
        echo json_encode(['info' => 'user_id уже настроен в файле send.php'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $ch = curl_init('https://platform-api.max.ru/updates?limit=5');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_HTTPHEADER     => ['Authorization: ' . $MAX_BOT_TOKEN]
    ]);
    $res = curl_exec($ch);
    curl_close($ch);

    $updates = json_decode($res, true);
    $foundId = null;
    $foundName = '';

    if (!empty($updates['updates']) && is_array($updates['updates'])) {
        foreach (array_reverse($updates['updates']) as $upd) {
            if (!empty($upd['message']['sender']['user_id'])) {
                $foundId = $upd['message']['sender']['user_id'];
                $foundName = $upd['message']['sender']['name'] ?? '';
                break;
            }
            if (!empty($upd['user']['user_id'])) {
                $foundId = $upd['user']['user_id'];
                $foundName = $upd['user']['name'] ?? '';
                break;
            }
        }
    }

    if ($foundId) {
        echo json_encode([
            'ok'      => true,
            'user_id' => (string)$foundId,
            'name'    => $foundName,
            'hint'    => 'Скопируйте значение user_id и вставьте его в $MAX_USER_ID в файле send.php'
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    } else {
        echo json_encode([
            'ok'    => false,
            'error' => 'Сообщений пока не найдено. Сначала отправьте боту @se15197396_bot слово «Привет» с рабочего телефона и обновите эту страницу.'
        ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    }
    exit;
}

// Разрешаем только POST-запросы для отправки заявок
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method Not Allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Читаем JSON из тела запроса
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    $data = $_POST;
}

// Защита от спам-ботов
if (!empty($data['website'])) {
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

// Проверяем номер телефона
$phoneRaw = isset($data['phone']) ? trim((string)$data['phone']) : '';
$digits   = preg_replace('/\D+/', '', $phoneRaw);

if (strlen($digits) < 11) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Некорректный номер телефона'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($digits[0] === '8') {
    $digits = '7' . substr($digits, 1);
}
$phoneFormatted = '+' . $digits;

$problem  = isset($data['problem'])  ? mb_substr(strip_tags(trim((string)$data['problem'])), 0, 150)  : 'Не указано';
$brand    = isset($data['brand'])    ? mb_substr(strip_tags(trim((string)$data['brand'])), 0, 100)    : 'Не указано';
$district = isset($data['district']) ? mb_substr(strip_tags(trim((string)$data['district'])), 0, 100) : 'Не указано';
$price    = isset($data['price'])    ? mb_substr(strip_tags(trim((string)$data['price'])), 0, 80)     : 'Не указано';

if (empty($MAX_CHAT_ID) && (empty($MAX_USER_ID) || strpos($MAX_USER_ID, 'ВСТАВЬТЕ') !== false)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Не указан $MAX_USER_ID в файле send.php'], JSON_UNESCAPED_UNICODE);
    exit;
}

$dateStr = date('d.m.Y H:i');
$message = "🔔 **НОВАЯ ЗАЯВКА — DOCTOR FROST 30**\n\n"
         . "📞 **Телефон:** {$phoneFormatted}\n"
         . "❄️ **Поломка:** {$problem}\n"
         . "🏷 **Марка:** {$brand}\n"
         . "📍 **Район:** {$district}\n"
         . "💰 **Ориентир:** {$price}\n"
         . "🕒 **Время:** {$dateStr}";

$queryParam = !empty($MAX_CHAT_ID)
    ? 'chat_id=' . urlencode($MAX_CHAT_ID)
    : 'user_id=' . urlencode($MAX_USER_ID);

$apiUrl = 'https://platform-api.max.ru/messages?' . $queryParam;

$payload = json_encode([
    'text'   => $message,
    'format' => 'markdown'
], JSON_UNESCAPED_UNICODE);

$ch = curl_init($apiUrl);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 12,
    CURLOPT_HTTPHEADER     => [
        'Content-Type: application/json; charset=utf-8',
        'Authorization: ' . $MAX_BOT_TOKEN
    ],
    CURLOPT_POSTFIELDS     => $payload
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr  = curl_error($ch);
curl_close($ch);

if (!empty($BACKUP_EMAIL)) {
    $subject = '=?UTF-8?B?' . base64_encode('Новая заявка с сайта doctorfrost30.ru') . '?=';
    $mailBody = str_replace('**', '', $message);
    $headers  = "MIME-Version: 1.0\r\n"
              . "Content-Type: text/plain; charset=UTF-8\r\n"
              . "From: no-reply@doctorfrost30.ru\r\n";
    @mail($BACKUP_EMAIL, $subject, $mailBody, $headers);
}

if ($curlErr || $httpCode < 200 || $httpCode >= 300) {
    http_response_code(502);
    echo json_encode([
        'ok'    => false,
        'error' => 'Ошибка отправки в MAX API (HTTP ' . $httpCode . ')'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);