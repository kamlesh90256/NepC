const db = require('../db');

async function createSeller(user_id, shop_name) {
  const res = await db.query('INSERT INTO sellers(user_id, shop_name) VALUES($1,$2) RETURNING *', [user_id, shop_name]);
  return res.rows[0];
}

async function findByUserId(user_id) {
  const res = await db.query('SELECT * FROM sellers WHERE user_id=$1', [user_id]);
  return res.rows[0];
}

async function listSellers(limit = 100) {
  const res = await db.query('SELECT * FROM sellers ORDER BY id DESC LIMIT $1', [limit]);
  return res.rows;
}

async function setVerified(seller_id, verified = true) {
  await db.query('UPDATE sellers SET verified=$1 WHERE id=$2', [verified, seller_id]);
}

async function getSellerStats(seller_id) {
  // returns count of products + total sales
  const productCount = await db.query('SELECT COUNT(*) as count FROM products WHERE seller_id=$1', [seller_id]);
  const sales = await db.query('SELECT SUM(oi.price * oi.quantity) as total FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE p.seller_id=$1', [seller_id]);
  return { products: parseInt(productCount.rows[0].count, 10), total_sales: sales.rows[0].total || 0 };
}

module.exports = { createSeller, findByUserId, listSellers, setVerified, getSellerStats };
