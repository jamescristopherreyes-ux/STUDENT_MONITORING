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
$user_id = $_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if ($role === 'admin') {
        $stmt = $pdo->query("SELECT * FROM students ORDER BY last_name, first_name");
        echo json_encode($stmt->fetchAll());
    } else if ($role === 'teacher') {
        $stmt = $pdo->prepare("
            SELECT DISTINCT s.* 
            FROM students s
            JOIN enrollments e ON s.id = e.student_id
            JOIN courses c ON e.course_id = c.id
            WHERE c.teacher_id = ?
            ORDER BY s.last_name, s.first_name
        ");
        $stmt->execute([$user_id]);
        echo json_encode($stmt->fetchAll());
    }
} else if ($method === 'POST') {
    if ($role !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Forbidden']);
        exit;
    }
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO students (student_id_number, first_name, last_name, dob, guardian_name, guardian_contact) VALUES (?, ?, ?, ?, ?, ?)");
    try {
        $stmt->execute([
            $data['student_id_number'],
            $data['first_name'],
            $data['last_name'],
            $data['dob'] ?? null,
            $data['guardian_name'] ?? null,
            $data['guardian_contact'] ?? null
        ]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } catch (\PDOException $e) {
        http_response_code(400);
        echo json_encode(['error' => 'Database error', 'details' => $e->getMessage()]);
    }
}
