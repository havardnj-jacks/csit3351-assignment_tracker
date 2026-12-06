<?php

// Admin only: makes a user an admin or a regular user

include "check_admin.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

// 1 = admin, 0 = regular user
if (($_POST["isAdmin"] ?? "") == "1") {
    $isAdmin = 1;
} else {
    $isAdmin = 0;
}

// Stops an admin from locking themselves out
if ($id == $userId) {
    echo json_encode(["error" => "You can't change your own role"]);
    exit;
}

$sql = "UPDATE users SET is_admin = ? WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $isAdmin, $id);
$stmt->execute();

echo json_encode(["success" => true]);

?>
