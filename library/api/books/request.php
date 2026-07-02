<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../../config/db.php';
session_start();

// Verify user is logged in
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validate input
if (empty($data['title'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Book title is required']);
    exit;
}

try {
    // Generate a random ISBN (13 digits)
    $isbn = '978' . mt_rand(1000000000, 9999999999);
    
    $stmt = $conn->prepare("
        INSERT INTO book_requests 
        (user_id, book_title, author, isbn) 
        VALUES (?, ?, ?, ?)
    ");
    $author = isset($data['author']) ? $data['author'] : null;

    $stmt->bind_param(
        "isss",
        $_SESSION['user_id'],
        $data['title'],
        $author,
        $isbn // Use the generated ISBN instead of user input
    );
    
    if ($stmt->execute()) {
        echo json_encode([
            'message' => 'Book request submitted successfully',
            'generated_isbn' => $isbn // Optional: return the generated ISBN
        ]);
    } else {
        throw new Exception('Failed to submit request');
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
} finally {
    $stmt->close();
    $conn->close();
}
?>