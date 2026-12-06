<?php

// Include this at the top of any PHP file that needs a logged-in user.
// It stops the request if nobody is logged in, and otherwise
// gives the file $userId to use in its SQL queries.

session_start();

if (!isset($_SESSION["user_id"])) {
    header("Content-Type: application/json");
    echo json_encode(["error" => "Please log in first"]);
    exit;
}

$userId = $_SESSION["user_id"];

?>
