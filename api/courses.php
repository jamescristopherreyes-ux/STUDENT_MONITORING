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
$course_id = $_GET['course_id'] ?? null;

if ($method === 'GET') {
    if ($course_id) {
        // Get students for a specific course
        $stmt = $pdo->prepare("
            SELECT s.*, e.id as enrollment_id
            FROM students s
            JOIN enrollments e ON s.id = e.student_id
            WHERE e.course_id = ?
        ");
        $stmt->execute([$course_id]);
        echo json_encode($stmt->fetchAll());
        exit;
    }

    if ($role === 'admin') {
        $stmt = $pdo->query("
            SELECT c.*, u.full_name as teacher_name 
            FROM courses c
            LEFT JOIN users u ON c.teacher_id = u.id
        ");
        echo json_encode($stmt->fetchAll());
    } else if ($role === 'teacher') {
        $stmt = $pdo->prepare("SELECT * FROM courses WHERE teacher_id = ?");
        $stmt->execute([$user_id]);
        echo json_encode($stmt->fetchAll());
    }
}
