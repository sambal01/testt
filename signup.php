<?php
/**
 * Sign Up handler – creates new user accounts and stores in database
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

$name     = trim($_POST['name'] ?? '');
$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

// Validation
if (empty($name) || strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Please enter your full name (at least 2 characters).']);
    exit;
}
if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}
if (empty($password) || strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
    exit;
}

try {
    require_once __DIR__ . '/config.php';
    $pdo = getDbConnection();

    // Check if email already exists
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'An account with this email already exists.']);
        exit;
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $now = date('Y-m-d H:i:s');

    $stmt = $pdo->prepare(
        'INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)'
    );

    // Split name into first and last
    $parts = preg_split('/\s+/', $name, 2);
    $firstName = $parts[0];
    $lastName  = $parts[1] ?? '';

    $stmt->execute([$email, $passwordHash, $firstName, $lastName, 'user', $now, $now]);

    echo json_encode([
        'success' => true,
        'message' => 'Account created successfully! You can now sign in.',
    ]);
} catch (PDOException $e) {
    // Log error in production; don't expose DB details
    error_log('Signup error: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Database error. Please ensure the database is set up (see database.sql).',
    ]);
} catch (Exception $e) {
    error_log('Signup error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Something went wrong. Please try again.']);
}
