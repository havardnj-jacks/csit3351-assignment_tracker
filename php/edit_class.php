<?php

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;
$name = trim($_POST["name"] ?? "");
$time = trim($_POST["time"] ?? "");

if ($name == "" || $time == "") {
    echo json_encode(["error" => "Please fill in both boxes"]);
    exit;
}
    $sql = "UPDATE classes
            SET name = ?, meeting_time = ?
            WHERE id = ?";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssi", $name, $time, $id);
    $stmt->execute();

    echo json_encode(["success" => true]);



?>