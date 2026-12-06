<?php

// Admin only: one user's classes, assignments, and grades for the View button

include "check_admin.php";

header("Content-Type: application/json");

// The user the admin clicked "View" on (admin_user_data.php?id=2)
$id = $_GET["id"] ?? 0;

$sql = "SELECT username FROM users WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();

$user = $stmt->get_result()->fetch_assoc();

if (!$user) {
    echo json_encode(["error" => "User not found"]);
    exit;
}

// Their classes
$sql = "SELECT name, meeting_time AS time
        FROM classes
        WHERE user_id = ?
        ORDER BY name";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();

$classes = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Their assignments, with the class name if there is one
$sql = "SELECT
            a.title,
            COALESCE(c.name, '') AS className,
            COALESCE(DATE_FORMAT(a.due_date, '%Y-%m-%d'), '') AS dueDate,
            a.done
        FROM assignments AS a
        LEFT JOIN classes AS c ON a.class_id = c.id
        WHERE a.user_id = ?
        ORDER BY a.due_date";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();

$assignments = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Their grades, found through their classes
$sql = "SELECT c.name AS className, g.name, g.score, g.weight
        FROM grades AS g
        JOIN classes AS c ON g.class_id = c.id
        WHERE c.user_id = ?
        ORDER BY c.name";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();

$grades = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    "username" => $user["username"],
    "classes" => $classes,
    "assignments" => $assignments,
    "grades" => $grades
]);

?>
