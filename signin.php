<?php
/**
 * Sign In handler – authenticates users against database
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}
if (empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Please enter your password.']);
    exit;
}

try {
    require_once __DIR__ . '/config.php';
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('SELECT id, password_hash, first_name, is_active FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !$user['is_active']) {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
        exit;
    }

    if (!password_verify($password, $user['password_hash'])) {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
        exit;
    }

    // Update last login (optional)
    $pdo->prepare('UPDATE users SET last_login = ? WHERE id = ?')
        ->execute([date('Y-m-d H:i:s'), $user['id']]);

    echo json_encode([
        'success' => true,
        'message' => 'Welcome back, ' . htmlspecialchars($user['first_name']) . '!',
    ]);
} catch (PDOException $e) {
    error_log('Signin error: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Database error. Please try again later.',
    ]);
} catch (Exception $e) {
    error_log('Signin error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Something went wrong. Please try again.']);
}
