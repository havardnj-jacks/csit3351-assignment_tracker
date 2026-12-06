<?php

// Tells the page who is logged in. startPage() in app.js calls this first.

session_start();

header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["loggedIn" => false]);
    exit;
}

include "database.php";

$userId = $_SESSION["user_id"];

// Look the user up again so the page always gets the
// current username and admin status from the database
$sql = "SELECT username, is_admin FROM users WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();

$result = $stmt->get_result();
$user = $result->fetch_assoc();

// The account might have been deleted by an admin
if (!$user) {
    $_SESSION = [];
    session_destroy();
    echo json_encode(["loggedIn" => false]);
    exit;
}

echo json_encode([
    "loggedIn" => true,
    "username" => $user["username"],
    "isAdmin" => $user["is_admin"] == 1
]);

?>
