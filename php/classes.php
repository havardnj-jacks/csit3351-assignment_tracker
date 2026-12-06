<?php

// Sends back the logged-in user's classes as JSON

include "check_login.php";
include "database.php";

// Only get the classes that belong to the logged-in user
$sql = "SELECT id, name, meeting_time AS time, color
        FROM classes
        WHERE user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();

$classes = [];

while ($row = $result->fetch_assoc()) {
    $classes[] = $row;
}

header("Content-Type: application/json");

echo json_encode($classes);

?>
