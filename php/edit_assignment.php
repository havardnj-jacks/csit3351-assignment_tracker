<?php

header("Content-Type: application/json");

include "database.php";

$id = $_POST["id"] ?? 0;
$title = trim($_POST["title"] ?? "");
$dueDate = $_POST["dueDate"] ?? "";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

if ($title == "") {
    echo json_encode(["error" => "Please enter a task title"]);
    exit;
}

if ($dueDate == "") {
    $dueDate = null;
}

$sql = "UPDATE assignments
        SET title = ?, due_date = ?
        WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ssi", $title, $dueDate, $id);
$stmt->execute();

echo json_encode(["success" => true]);

?>