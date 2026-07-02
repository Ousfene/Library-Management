<?php
// Headers must be at the very top
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../config/db.php';
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $conn->connect_error]);
    exit;
}

// Get raw JSON data FIRST
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Check if JSON decoding succeeded
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data']);
    exit;
}

// THEN sanitize the data
$data = array_map('trim', $data);
$data = array_map('htmlspecialchars', $data);

// Validate input
$errors = [];

if (empty($data['name'])) {
    $errors['name'] = 'Name is required';
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Valid email is required';
}

if (!preg_match('/^[0-9]{8}$/', $data['phone'])) {
    $errors['phone'] = 'Phone must be 8 digits';
}

if (strlen($data['password']) < 8) {
    $errors['password'] = 'Password must be at least 8 characters';
}

if ($data['password'] !== $data['confirmPassword']) {
    $errors['confirmPassword'] = 'Passwords do not match';
}

if (empty($data['birthday']) || strtotime($data['birthday']) > time()) {
    $errors['birthday'] = 'Valid birthday is required';
}

// Return errors if any
if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['errors' => $errors]);
    exit;
}

try {
    // Check if email exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $data['email']);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows > 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Email already registered']);
        exit;
    }

    // Hash password
    $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);

    // Insert user
    $stmt = $conn->prepare("INSERT INTO users (name, email, phone, password, birthday) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", 
        $data['name'],
        $data['email'],
        $data['phone'],
        $hashedPassword,
        $data['birthday']
    );

    if ($stmt->execute()) {
        echo json_encode(['message' => 'Registration successful!']);
    } else {
        throw new Exception('Database error');
    }
}  catch (Exception $e) {
    error_log('Registration Error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Registration failed: ' . $e->getMessage(),
        'debug' => $conn->error // Add MySQL error info
    ]);
    exit;
} finally {
    $stmt->close();
    $conn->close();
}
?>