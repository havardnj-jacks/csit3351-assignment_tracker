<?php

// Connects to MySQL. Every PHP file that runs SQL includes this.
// These are WAMP's default login settings (root with no password).
$conn = new mysqli("localhost", "root", "", "assignment_tracker");

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

?>