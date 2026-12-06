<?php

// Adds a grade to one of the user's classes (Grades page)

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$className = trim($_POST["className"] ?? "");
$name = trim($_POST["name"] ?? "");
$score = $_POST["score"] ?? "";
$weight = $_POST["weight"] ?? "";

if ($className == "" || $name == "" || $score == "" || $weight == "") {
    echo json_encode(["error" => "Please fill in all the boxes"]);
    exit;
}

if ($score < 0 || $score > 100 || $weight < 1 || $weight > 100) {
    echo json_encode(["error" => "Score must be 0-100 and weight must be 1-100"]);
    exit;
}

// Find the class id, only looking at this user's classes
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

$sql = "INSERT INTO grades (class_id, name, score, weight)
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("isdd", $classId, $name, $score, $weight);
$stmt->execute();

echo json_encode(["success" => true]);

?>
