<?php

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;

$conn->begin_transaction();

try {
    $sql = "UPDATE assignments SET class_id = NULL WHERE class_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $sql = "DELETE FROM grades WHERE class_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $sql = "DELETE FROM classes WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $conn->commit();

    echo json_encode(["success" => true]);

} catch (Exception $error) {
    $conn->rollback();
    echo json_encode(["error" => $error->getMessage()]);
}

?>