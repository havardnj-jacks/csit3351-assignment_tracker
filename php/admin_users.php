<?php

// Admin only: list of every user for the table on the Admin page

include "check_admin.php";

// Every user, plus how many classes, assignments, and grades they have
$sql = "SELECT
            u.id,
            u.username,
            u.email,
            u.is_admin,
            (SELECT COUNT(*) FROM classes WHERE user_id = u.id) AS classCount,
            (SELECT COUNT(*) FROM assignments WHERE user_id = u.id) AS assignmentCount,
            (SELECT COUNT(*) FROM grades AS g
                JOIN classes AS c ON g.class_id = c.id
                WHERE c.user_id = u.id) AS gradeCount
        FROM users AS u
        ORDER BY u.id";

$result = $conn->query($sql);

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

header("Content-Type: application/json");

echo json_encode($users);

?>
