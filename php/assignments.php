<?php

// Sends back the logged-in user's assignments as JSON

include "check_login.php";
include "database.php";

// Only get the assignments that belong to the logged-in user.
// LEFT JOIN keeps assignments that have no class, and COALESCE
// turns NULL into "" so the JavaScript doesn't have to check for null.
$sql = "SELECT
            a.id,
            a.title,
            COALESCE(c.name, '') AS className,
            COALESCE(DATE_FORMAT(a.due_date, '%Y-%m-%d'), '') AS dueDate,
            a.done
        FROM assignments AS a
        LEFT JOIN classes AS c ON a.class_id = c.id
        WHERE a.user_id = ?
        ORDER BY a.due_date";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();

$assignments = [];

while ($row = $result->fetch_assoc()) {
    $assignments[] = $row;
}

header("Content-Type: application/json");

echo json_encode($assignments);

?>
