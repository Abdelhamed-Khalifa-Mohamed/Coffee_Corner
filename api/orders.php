<?php
// GET api/orders.php   (admin only: send header  X-Admin-Key: <ADMIN_KEY>)
// Returns the latest 100 orders, each with its items.
header("Content-Type: application/json; charset=utf-8");
require "../config/db.php";
require_admin();

$orders = $pdo->query(
  "SELECT id, customer_name, pickup_time, note, payment_method, rating, total, status, created_at
   FROM orders ORDER BY id DESC LIMIT 100"
)->fetchAll();

if ($orders) {
  $ids = array_column($orders, "id");
  $in  = implode(",", array_fill(0, count($ids), "?"));

  $stmt = $pdo->prepare(
    "SELECT oi.order_id, p.name, oi.size, oi.quantity, oi.unit_price
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id IN ($in)"
  );
  $stmt->execute($ids);

  $byOrder = [];
  foreach ($stmt->fetchAll() as $it) {
    $byOrder[$it["order_id"]][] = [
      "name"       => $it["name"],
      "size"       => $it["size"],
      "quantity"   => (int)$it["quantity"],
      "unit_price" => (float)$it["unit_price"]
    ];
  }

  foreach ($orders as &$o) {
    $o["order_no"] = "CC-" . (1000 + $o["id"]);
    $o["total"]    = (float)$o["total"];
    $o["items"]    = $byOrder[$o["id"]] ?? [];
  }
}

echo json_encode($orders, JSON_UNESCAPED_UNICODE);
