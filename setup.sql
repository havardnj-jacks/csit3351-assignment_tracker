-- Assignment Tracker database setup
-- Import this file in phpMyAdmin (Import tab) or paste it into the SQL tab.
-- WARNING: this deletes the existing tables and all data in them.
--
-- Test accounts (log in with email + password):
--   Admin:   admin@tracker.com    / Admin1234
--   Student: student@tracker.com  / Student1234

CREATE DATABASE IF NOT EXISTS assignment_tracker
DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE assignment_tracker;

-- Drop the old tables (child tables first because of the foreign keys)
DROP TABLE IF EXISTS grades;
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS users;

-- Users who can log in. is_admin = 1 means administrator.
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(191) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY username (username),
    UNIQUE KEY email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Each class belongs to one user.
-- If the user is deleted, their classes are deleted too.
CREATE TABLE classes (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    meeting_time VARCHAR(100) NOT NULL,
    color CHAR(7) NOT NULL DEFAULT '#6c5ce7',
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Each assignment belongs to one user. The class is optional.
-- If the class is deleted, the assignment stays but has no class.
CREATE TABLE assignments (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    class_id INT DEFAULT NULL,
    title VARCHAR(200) NOT NULL,
    due_date DATE DEFAULT NULL,
    done TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Each grade belongs to a class (and the class belongs to a user).
-- If the class is deleted, its grades are deleted too.
CREATE TABLE grades (
    id INT NOT NULL AUTO_INCREMENT,
    class_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    weight DECIMAL(5,2) NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Test accounts. Passwords are stored as password_hash() hashes.
INSERT INTO users (username, email, password_hash, is_admin) VALUES
('admin', 'admin@tracker.com', '$2y$10$EJz5LDfknqAwcSFUVufR9OFJ1NBxyi89BUiVGGoYqHr4XGNcIJn.u', 1),
('student', 'student@tracker.com', '$2y$10$KuWxaa0xmkJfhXvEcTNifO0MAEEuqBHpukwxNwwlLJlLr0qtgnr86', 0);

-- Sample data for the student account (user id 2) so the pages aren't empty.
-- Due dates use CURDATE() so they are always close to the day you import this.
INSERT INTO classes (id, user_id, name, meeting_time, color) VALUES
(1, 2, 'CSIT 3351', 'Mon / Wed 9:00 AM', '#6c5ce7'),
(2, 2, 'MATH 2313', 'Tue / Thu 11:00 AM', '#e17055'),
(3, 2, 'ENGL 1302', 'Fri 1:00 PM', '#00a884');

INSERT INTO assignments (user_id, class_id, title, due_date, done) VALUES
(2, 1, 'Final Project', CURDATE() + INTERVAL 5 DAY, 0),
(2, 1, 'Lab 6', CURDATE() + INTERVAL 1 DAY, 0),
(2, 2, 'Homework 9', CURDATE() - INTERVAL 2 DAY, 0),
(2, 2, 'Exam 3', CURDATE() + INTERVAL 9 DAY, 0),
(2, 3, 'Research Paper Draft', CURDATE() - INTERVAL 4 DAY, 1),
(2, NULL, 'Buy parking pass', NULL, 0);

INSERT INTO grades (class_id, name, score, weight) VALUES
(1, 'Exam 1', 88, 25),
(1, 'Labs', 95, 20),
(2, 'Exam 1', 76, 30),
(2, 'Homework', 90, 15),
(3, 'Essay 1', 84, 20);
