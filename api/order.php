<?php
// POST api/order.php
// Body (JSON): { name, pickup_time, note, payment, rating, items: [{ id, size, qty }] }
// Returns:     { status: "success", order_id, order_no, total }
header("Content-Type: application/json; charset=utf-8");
require "../config/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo json_encode(["status" => "error", "message" => "Method not allowed"]);
  exit;
}

$data    = json_decode(file_get_contents("php://input"), true);
$name    = trim($data["name"] ?? "");
$pickup  = trim($data["pickup_time"] ?? "");
$note    = trim($data["note"] ?? "");
$payment = trim($data["payment"] ?? "");
$rating  = (int)($data["rating"] ?? 0);
$items   = $data["items"] ?? [];

if ($rating < 1 || $rating > 5) $rating = null;

if ($name === "" || $pickup === "" || $payment === "" || !is_array($items) || count($items) === 0) {
  http_response_code(400);
  echo json_encode(["status" => "error", "message" => "Missing data"]);
  exit;
}

try {
  $pdo->beginTransaction();

  $productStmt = $pdo->prepare("SELECT id, price FROM products WHERE slug = ?");
  $sizeStmt    = $pdo->prepare("SELECT extra FROM sizes WHERE name = ?");

  $total = 0;
  $rows  = [];

  foreach ($items as $item) {
    $qty = (int)($item["qty"] ?? 0);
    if ($qty < 1 || $qty > 10) throw new Exception("Invalid quantity");

    $productStmt->execute([$item["id"] ?? ""]);
    $product = $productStmt->fetch();

    $sizeStmt->execute([$item["size"] ?? ""]);
    $extra = $sizeStmt->fetchColumn();

    if (!$product || $extra === false) throw new Exception("Invalid item");

    // the price is always taken from the database, never from the browser
    $unit   = $product["price"] + $extra;
    $total += $unit * $qty;
    $rows[] = [$product["id"], $item["size"], $qty, $unit];
  }

  $stmt = $pdo->prepare(
    "INSERT INTO orders (customer_name, pickup_time, note, payment_method, rating, total)
     VALUES (?, ?, ?, ?, ?, ?)"
  );
  $stmt->execute([$name, $pickup, $note, $payment, $rating, $total]);
  $orderId = (int)$pdo->lastInsertId();

  $itemStmt = $pdo->prepare(
    "INSERT INTO order_items (order_id, product_id, size, quantity, unit_price)
     VALUES (?, ?, ?, ?, ?)"
  );
  foreach ($rows as $r) {
    $itemStmt->execute([$orderId, $r[0], $r[1], $r[2], $r[3]]);
  }

  $pdo->commit();
  echo json_encode([
    "status"   => "success",
    "order_id" => $orderId,
    "order_no" => "CC-" . (1000 + $orderId),
    "total"    => $total
  ]);

} catch (Exception $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  http_response_code(400);
  echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
