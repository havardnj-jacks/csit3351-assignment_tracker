<?php

// Saves a class's new name, time, or color

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;
$name = trim($_POST["name"] ?? "");
$time = trim($_POST["time"] ?? "");
$color = $_POST["color"] ?? "#6c5ce7";

if ($name == "" || $time == "") {
    echo json_encode(["error" => "The name and meeting time can't be empty"]);
    exit;
}

// Assignments and grades point to the class by id,
// so renaming the class here updates them too
$sql = "UPDATE classes SET name = ?, meeting_time = ?, color = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sssii", $name, $time, $color, $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
