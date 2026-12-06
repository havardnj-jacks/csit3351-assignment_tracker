<?php

// Deletes one assignment (Remove/Delete buttons on Home and To-Do)

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

$sql = "DELETE FROM assignments WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
