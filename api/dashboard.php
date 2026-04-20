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
$action = $_GET['action'] ?? 'summary';

if ($action === 'summary') {
    if ($role === 'admin') {
        $stats = [];
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM students WHERE status='active'");
        $stats['totalStudents'] = $stmt->fetch()['count'];
        
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM courses");
        $stats['totalCourses'] = $stmt->fetch()['count'];

        echo json_encode($stats);
    } else if ($role === 'teacher') {
        $stats = [];
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM courses WHERE teacher_id = ?");
        $stmt->execute([$user_id]);
        $stats['myCourses'] = $stmt->fetch()['count'];
        
        $stmt = $pdo->prepare("
            SELECT COUNT(DISTINCT e.student_id) as count 
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE c.teacher_id = ?
        ");
        $stmt->execute([$user_id]);
        $stats['myStudents'] = $stmt->fetch()['count'];

        echo json_encode($stats);
    }
}
