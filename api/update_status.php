<?php
// POST api/update_status.php   (admin only: header  X-Admin-Key: <ADMIN_KEY>)
// Body (JSON): { id, status }   status = new | preparing | done
header("Content-Type: application/json; charset=utf-8");
require "../config/db.php";
require_admin();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo json_encode(["status" => "error", "message" => "Method not allowed"]);
  exit;
}

$data   = json_decode(file_get_contents("php://input"), true);
$id     = (int)($data["id"] ?? 0);
$status = $data["status"] ?? "";

if ($id < 1 || !in_array($status, ["new", "preparing", "done"], true)) {
  http_response_code(400);
  echo json_encode(["status" => "error", "message" => "Invalid data"]);
  exit;
}

$stmt = $pdo->prepare("UPDATE orders SET status = ? WHERE id = ?");
$stmt->execute([$status, $id]);

echo json_encode(["status" => "success"]);
