<?php

// Checks or unchecks the Done box on an assignment

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

// 1 = done, 0 = not done
if (($_POST["done"] ?? "") == "1") {
    $done = 1;
} else {
    $done = 0;
}

$sql = "UPDATE assignments SET done = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("iii", $done, $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
