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
$password  = trim($data['password'] ?? '');
$phone     = trim($data['phone'] ?? '');
$plan      = trim($data['plan'] ?? 'silver');

if (empty($full_name) || empty($email) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Name, email and password are required']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
    exit;
}

// Validate plan
$allowed_plans = ['silver', 'gold', 'platinum'];
if (!in_array($plan, $allowed_plans)) {
    $plan = 'silver';
}

try {
    $stmt = $pdo->prepare('SELECT id FROM members WHERE email = ?');
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Email already registered']);
        exit;
    }

    $hashed_password = password_hash($password, PASSWORD_BCRYPT);

    $stmt = $pdo->prepare('
        INSERT INTO members (full_name, email, password, phone, plan, status, joined_date)
        VALUES (?, ?, ?, ?, ?, \'active\', NOW())
    ');
    $stmt->execute([$full_name, $email, $hashed_password, $phone, $plan]);

    $member_id = $pdo->lastInsertId();

    // Auto-login after register
    session_start();
    $_SESSION['member_id']   = $member_id;
    $_SESSION['member_name'] = $full_name;
    $_SESSION['member_plan'] = $plan;

    echo json_encode([
        'success' => true,
        'message' => 'Registration successful! Welcome to Unfit to Fit.',
        'member'  => [
            'id'        => $member_id,
            'full_name' => $full_name,
            'email'     => $email,
            'plan'      => $plan
        ]
    ]);

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Registration failed. Please try again.']);
}
?>