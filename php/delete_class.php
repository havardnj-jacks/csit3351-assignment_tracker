<?php

// Deletes one class (Remove button on the Classes page)

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

// The foreign keys in setup.sql handle the rest:
// the class's grades get deleted, and its assignments are kept with no class
$sql = "DELETE FROM classes WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
