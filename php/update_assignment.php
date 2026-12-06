<?php

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;
$title = trim($_POST["title"] ?? "");
$dueDate = $_POST["dueDate"] ?? "";

if ($title == "") {
    echo json_encode(["error" => "The title can't be empty"]);
    exit;
}

if ($dueDate == "") {
    $dueDate = null;
}

// user_id is in the WHERE so users can only change their own assignments
$sql = "UPDATE assignments SET title = ?, due_date = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ssii", $title, $dueDate, $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
