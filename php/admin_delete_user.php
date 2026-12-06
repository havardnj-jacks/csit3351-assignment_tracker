<?php

// Admin only: deletes a user and everything they saved

include "check_admin.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

if ($id == $userId) {
    echo json_encode(["error" => "You can't delete your own account"]);
    exit;
}

// The foreign keys delete the user's classes, assignments, and grades too
$sql = "DELETE FROM users WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();

echo json_encode(["success" => true]);

?>
