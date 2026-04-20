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
    $student_id = $_GET['student_id'] ?? null;
    if ($student_id) {
        $stmt = $pdo->prepare("
            SELECT g.*, c.course_name
            FROM grades g
            JOIN enrollments e ON g.enrollment_id = e.id
            JOIN courses c ON e.course_id = c.id
            WHERE e.student_id = ?
            ORDER BY g.recorded_date DESC
        ");
        $stmt->execute([$student_id]);
        echo json_encode($stmt->fetchAll());
        exit;
    }

    $course_id = $_GET['course_id'] ?? null;
    if ($course_id) {
        $stmt = $pdo->prepare("
            SELECT g.*, e.student_id, s.first_name, s.last_name
            FROM grades g
            JOIN enrollments e ON g.enrollment_id = e.id
            JOIN students s ON e.student_id = s.id
            WHERE e.course_id = ?
            ORDER BY s.last_name, g.recorded_date DESC
        ");
        $stmt->execute([$course_id]);
        echo json_encode($stmt->fetchAll());
        exit;
    }

    echo json_encode([]);
} else if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("
        INSERT INTO grades (enrollment_id, assessment_name, score, max_score, recorded_date) 
        VALUES (?, ?, ?, ?, ?)
    ");
    try {
        $stmt->execute([
            $data['enrollment_id'],
            $data['assessment_name'],
            $data['score'],
            $data['max_score'] ?? 100.00,
            $data['recorded_date']
        ]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } catch (\PDOException $e) {
        http_response_code(400);
        echo json_encode(['error' => 'Database error', 'details' => $e->getMessage()]);
    }
}
