<?php

// Saves changes from the Edit button on an assignment

include "check_login.php";

header("Content-Type: application/json");

include "database.php";

if ($_SERVER["REQUEST_METHOD"] != "POST") {
    echo json_encode(["error" => "POST request required"]);
    exit;
}

$id = $_POST["id"] ?? 0;
$title = trim($_POST["title"] ?? "");
$className = trim($_POST["className"] ?? "");
$dueDate = $_POST["dueDate"] ?? "";

if ($title == "") {
    echo json_encode(["error" => "The title can't be empty"]);
    exit;
}

if ($dueDate == "") {
    $dueDate = null;
}

// A blank class name means "no class"
$classId = null;

if ($className != "") {
    $sql = "SELECT id FROM classes WHERE name = ? AND user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("si", $className, $userId);
    $stmt->execute();

    $result = $stmt->get_result();
    $class = $result->fetch_assoc();

    if (!$class) {
        echo json_encode(["error" => "Class not found"]);
        exit;
    }

    $classId = $class["id"];
}

// user_id is in the WHERE so users can only change their own assignments
$sql = "UPDATE assignments SET title = ?, class_id = ?, due_date = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sisii", $title, $classId, $dueDate, $id, $userId);
$stmt->execute();

echo json_encode(["success" => true]);

?>
