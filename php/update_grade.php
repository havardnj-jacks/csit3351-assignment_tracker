<?php

// Saves changes from the Edit button on a grade

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;
$name = trim($_POST["name"] ?? "");
$score = $_POST["score"] ?? "";
$weight = $_POST["weight"] ?? "";

if ($name == "" || $score == "" || $weight == "") {
    echo json_encode(["error" => "Please fill in all the boxes"]);
    exit;
}

if ($score < 0 || $score > 100 || $weight < 1 || $weight > 100) {
    echo json_encode(["error" => "Score must be 0-100 and weight must be 1-100"]);
    exit;
}

// Only update the grade if its class belongs to this user
$sql = "UPDATE grades SET name = ?, score = ?, weight = ?
        WHERE id = ?
        AND class_id IN (SELECT id FROM classes WHERE user_id = ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sddii", $name, $score, $weight, $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
