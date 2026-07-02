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
if (empty($data['book_id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Book ID is required']);
    exit;
}

try {
    // Check if book is available
    $checkStmt = $conn->prepare("SELECT status FROM books WHERE id = ?");
    $checkStmt->bind_param("i", $data['book_id']);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $book = $result->fetch_assoc();
    
    if (!$book || $book['status'] !== 'available') {
        http_response_code(400);
        echo json_encode(['error' => 'Book is not available for borrowing']);
        exit;
    }

    // Calculate due date (2 weeks from now)
    $dueDate = date('Y-m-d', strtotime('+2 weeks'));
    
    // Update book status
    $updateStmt = $conn->prepare("
        UPDATE books 
        SET status = 'borrowed', 
            borrower_id = ?, 
            due_date = ? 
        WHERE id = ?
    ");
    $updateStmt->bind_param(
        "isi",
        $_SESSION['user_id'],
        $dueDate,
        $data['book_id']
    );
    
    if ($updateStmt->execute()) {
        echo json_encode([
            'message' => 'Book borrowed successfully',
            'due_date' => $dueDate
        ]);
    } else {
        throw new Exception('Failed to borrow book');
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
} finally {
    if (isset($checkStmt)) $checkStmt->close();
    if (isset($updateStmt)) $updateStmt->close();
    $conn->close();
}
?>