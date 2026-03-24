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

$email    = trim($data['email'] ?? '');
$password = trim($data['password'] ?? '');

if (empty($email) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Email and password are required']);
    exit;
}

try {
    $stmt = $pdo->prepare('SELECT * FROM members WHERE email = ?');
    $stmt->execute([$email]);
    $member = $stmt->fetch();

    if (!$member) {
        echo json_encode(['success' => false, 'message' => 'No account found with this email']);
        exit;
    }

    if (!password_verify($password, $member['password'])) {
        echo json_encode(['success' => false, 'message' => 'Incorrect password']);
        exit;
    }

    if ($member['status'] !== 'active') {
        echo json_encode(['success' => false, 'message' => 'Your account has been suspended. Contact support.']);
        exit;
    }

    // Start session so user stays logged in
    session_start();
    $_SESSION['member_id']   = $member['id'];
    $_SESSION['member_name'] = $member['full_name'];
    $_SESSION['member_plan'] = $member['plan'];

    echo json_encode([
        'success' => true,
        'message' => 'Login successful! Welcome back, ' . $member['full_name'],
        'member'  => [
            'id'        => $member['id'],
            'full_name' => $member['full_name'],
            'email'     => $member['email'],
            'phone'     => $member['phone'],
            'plan'      => $member['plan'],
            'joined'    => $member['joined_date']
        ]
    ]);

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Login failed. Please try again.']);
}
?>