<?php
// GET  api/products.php  ->  list of drinks (same shape as the DRINKS array in script.js)
header("Content-Type: application/json; charset=utf-8");
require "../config/db.php";

$rows = $pdo->query(
  "SELECT slug AS id, name, description AS `desc`, price, category, tag, image
   FROM products ORDER BY id"
)->fetchAll();

foreach ($rows as &$r) {
  $r["price"] = (float)$r["price"];
}

echo json_encode($rows, JSON_UNESCAPED_UNICODE);
