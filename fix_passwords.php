<?php
require_once 'api/config.php';
$hash = password_hash('password123', PASSWORD_DEFAULT);
$pdo->query("UPDATE users SET password_hash = '$hash'");
echo "Passwords updated successfully.\n";
