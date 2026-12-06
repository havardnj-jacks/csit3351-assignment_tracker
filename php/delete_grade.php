<?php

// Deletes one grade (Remove button on the Grades page)

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

// Only delete the grade if its class belongs to this user
$sql = "DELETE FROM grades
        WHERE id = ?
        AND class_id IN (SELECT id FROM classes WHERE user_id = ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
