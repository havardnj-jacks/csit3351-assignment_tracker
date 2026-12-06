<?php

// Adds a new assignment. Called from addAssignmentFromForm() in app.js

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$title = trim($_POST["title"] ?? "");
$className = trim($_POST["className"] ?? "");
$dueDate = $_POST["dueDate"] ?? "";

if ($title == "") {
    echo json_encode(["error" => "Please enter a task title"]);
    exit;
}

if ($dueDate == "") {
    $dueDate = null;
}

$classId = null;

if ($className != "") {
    // Only look at this user's classes, so two users can
    // both have a class with the same name
    $sql = "SELECT id FROM classes WHERE name = ? AND user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("si", $className, $userId);
    $stmt->execute();

    $result = $stmt->get_result();
    $class = $result->fetch_assoc();

    if (!$class) {
        echo json_encode(["error" => "Class not found"]);
        exit;
    }

    $classId = $class["id"];
}

// Save the assignment under the logged-in user
$sql = "INSERT INTO assignments (user_id, title, class_id, due_date, done)
        VALUES (?, ?, ?, ?, 0)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("isis", $userId, $title, $classId, $dueDate);
$stmt->execute();

echo json_encode(["success" => true]);

?>
