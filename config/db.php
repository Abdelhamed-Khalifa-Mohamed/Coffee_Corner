<?php
// Database settings: change these 4 values when you upload to the hosting server.
const DB_HOST = "localhost";
const DB_NAME = "coffee_corner";
const DB_USER = "root";
const DB_PASS = "";

// Password for the admin endpoints (orders.php, update_status.php). Change it!
const ADMIN_KEY = "Admin123";

try {
  $pdo = new PDO(
    "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
    DB_USER,
    DB_PASS,
    [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
  );
} catch (PDOException $e) {
  http_response_code(500);
  header("Content-Type: application/json; charset=utf-8");
  echo json_encode(["status" => "error", "message" => "Database connection failed"]);
  exit;
}

// Stops the request unless the admin key header is correct.
function require_admin() {
  $key = $_SERVER["HTTP_X_ADMIN_KEY"] ?? "";
  if (!hash_equals(ADMIN_KEY, $key)) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
  }
}
