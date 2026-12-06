<?php

// Sends back the logged-in user's grades as JSON

include "check_login.php";
include "database.php";

// grades doesn't have a user_id, so JOIN to classes
// to find the grades that belong to this user
$sql = "SELECT g.id, c.name AS className, g.name, g.score, g.weight
        FROM grades AS g
        JOIN classes AS c ON g.class_id = c.id
        WHERE c.user_id = ?
        ORDER BY g.id";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();

$grades = [];

while ($row = $result->fetch_assoc()) {
    $grades[] = $row;
}

header("Content-Type: application/json");

echo json_encode($grades);

?>
