<?php

// Include this at the top of any admin-only PHP file.
// It makes sure someone is logged in AND that they are an admin.
// It also connects to the database, so the admin file can use $conn.

include "check_login.php";
include "database.php";

$sql = "SELECT is_admin FROM users WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user || $user["is_admin"] != 1) {
    header("Content-Type: application/json");
    echo json_encode(["error" => "Only admins can do that"]);
    exit;
}

?>
