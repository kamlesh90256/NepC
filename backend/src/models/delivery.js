const db = require('../db');

async function createDelivery(order_id, delivery_partner, tracking_number) {
  const res = await db.query(
    'INSERT INTO deliveries(order_id, delivery_partner, tracking_number) VALUES($1,$2,$3) RETURNING *',
    [order_id, delivery_partner, tracking_number]
  );
  return res.rows[0];
}

async function updateDeliveryStatus(delivery_id, status) {
  await db.query('UPDATE deliveries SET status=$1 WHERE id=$2', [status, delivery_id]);
  if (status === 'delivered') {
    await db.query('UPDATE deliveries SET delivered_at=now() WHERE id=$1', [delivery_id]);
  }
}

async function getDeliveryByOrderId(order_id) {
  const res = await db.query('SELECT * FROM deliveries WHERE order_id=$1', [order_id]);
  return res.rows[0];
}

async function getDeliveryById(delivery_id) {
  const res = await db.query('SELECT * FROM deliveries WHERE id=$1', [delivery_id]);
  return res.rows[0];
}

async function updateOrderStatus(order_id, new_status) {
  const orderRes = await db.query('SELECT status FROM orders WHERE id=$1', [order_id]);
  const old_status = orderRes.rows[0]?.status;
  await db.query('UPDATE orders SET status=$1 WHERE id=$2', [new_status, order_id]);
  await db.query('INSERT INTO order_status_history(order_id, old_status, new_status) VALUES($1,$2,$3)', [order_id, old_status, new_status]);
}

module.exports = { createDelivery, updateDeliveryStatus, getDeliveryByOrderId, getDeliveryById, updateOrderStatus };
