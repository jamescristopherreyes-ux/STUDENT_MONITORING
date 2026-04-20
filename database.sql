-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS student_monitor;
USE student_monitor;

-- Drop tables if they exist to allow clean re-initialization
DROP TABLE IF EXISTS grades;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS disciplinary_records;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;

-- Users table (Admins and Teachers)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'teacher') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table for authentication
CREATE TABLE sessions (
    id VARCHAR(128) PRIMARY KEY,
    user_id INT NOT NULL,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Students table
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id_number VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    dob DATE,
    guardian_name VARCHAR(100),
    guardian_contact VARCHAR(50),
    status ENUM('active', 'inactive', 'graduated') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    teacher_id INT,
    academic_year VARCHAR(20) NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Enrollments table
CREATE TABLE enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE(student_id, course_id)
);

-- Attendance table
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'Late') NOT NULL,
    remarks VARCHAR(255),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    UNIQUE(enrollment_id, attendance_date)
);

-- Grades table
CREATE TABLE grades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL,
    assessment_name VARCHAR(100) NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    max_score DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    recorded_date DATE NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE
);

-- Disciplinary Records table
CREATE TABLE disciplinary_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    reported_by INT NOT NULL,
    incident_date DATE NOT NULL,
    description TEXT NOT NULL,
    action_taken VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Seed Data
-- password hash for 'password123'
INSERT INTO users (username, password_hash, full_name, role) VALUES 
('admin1', '$2y$10$w1vqz5rXnLYvLd/tXw31ee.0bI3DqB.hG/.bF0Y5c1/48MvE0Q.R2', 'System Administrator', 'admin'),
('teacher1', '$2y$10$w1vqz5rXnLYvLd/tXw31ee.0bI3DqB.hG/.bF0Y5c1/48MvE0Q.R2', 'Jane Doe', 'teacher'),
('teacher2', '$2y$10$w1vqz5rXnLYvLd/tXw31ee.0bI3DqB.hG/.bF0Y5c1/48MvE0Q.R2', 'John Smith', 'teacher');

INSERT INTO students (student_id_number, first_name, last_name, dob, guardian_name, guardian_contact) VALUES
('STU-2026-001', 'Alice', 'Johnson', '2010-05-15', 'Robert Johnson', '555-0101'),
('STU-2026-002', 'Bob', 'Williams', '2010-08-22', 'Mary Williams', '555-0102'),
('STU-2026-003', 'Charlie', 'Brown', '2011-01-10', 'James Brown', '555-0103');

INSERT INTO courses (course_name, teacher_id, academic_year) VALUES
('Mathematics 101', 2, '2026-2027'),
('Science 101', 3, '2026-2027'),
('History 101', 2, '2026-2027');

INSERT INTO enrollments (student_id, course_id) VALUES
(1, 1), (1, 2), (1, 3),
(2, 1), (2, 2),
(3, 2), (3, 3);
