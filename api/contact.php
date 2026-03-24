<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../db/connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$full_name = trim($data['full_name'] ?? '');
$email     = trim($data['email'] ?? '');
$phone     = trim($data['phone'] ?? '');
$subject   = trim($data['subject'] ?? '');
$message   = trim($data['message'] ?? '');

if (empty($full_name) || empty($email) || empty($message)) {
    echo json_encode(['success' => false, 'message' => 'Name, email and message are required']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

try {
    $stmt = $pdo->prepare('
        INSERT INTO contact_messages (full_name, email, phone, subject, message, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
    ');
    $stmt->execute([$full_name, $email, $phone, $subject, $message]);

    echo json_encode([
        'success' => true,
        'message' => 'Message sent successfully! We will reply within 24 hours.'
    ]);

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Failed to send message. Please try again.']);
}
?>