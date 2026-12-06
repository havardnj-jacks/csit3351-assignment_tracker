<?php

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;


    $sql = "DELETE FROM assignments WHERE id = ?";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();

    echo json_encode(["success" => true]);


?>