<?php
require_once 'config.php';
session_start();

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$role = $_SESSION['role'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $course_id = $_GET['course_id'] ?? null;
    $date = $_GET['date'] ?? null;

    if (!$course_id || !$date) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing parameters']);
        exit;
    }

    $stmt = $pdo->prepare("
        SELECT a.*, e.student_id 
        FROM attendance a
        JOIN enrollments e ON a.enrollment_id = e.id
        WHERE e.course_id = ? AND a.attendance_date = ?
    ");
    $stmt->execute([$course_id, $date]);
    echo json_encode($stmt->fetchAll());
} else if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $records = $data['records'] ?? []; 

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare("
            INSERT INTO attendance (enrollment_id, attendance_date, status, remarks) 
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE status = VALUES(status), remarks = VALUES(remarks)
        ");
        foreach ($records as $r) {
            $stmt->execute([
                $r['enrollment_id'],
                $r['date'],
                $r['status'],
                $r['remarks'] ?? null
            ]);
        }
        $pdo->commit();
        echo json_encode(['success' => true]);
    } catch (\PDOException $e) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(['error' => 'Database error', 'details' => $e->getMessage()]);
    }
}
