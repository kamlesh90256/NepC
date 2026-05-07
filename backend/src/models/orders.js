const db = require('../db');

async function createOrderFromCart(user_id, items, payment_method = 'COD') {
  // calculate total
  let total = 0;
  for (const it of items) {
    total += parseFloat(it.price) * parseInt(it.quantity, 10);
  }
  const ins = await db.query('INSERT INTO orders(user_id, total, currency, status, payment_method) VALUES($1,$2,$3,$4,$5) RETURNING *', [user_id, total, 'NPR', 'created', payment_method]);
  const order = ins.rows[0];
  for (const it of items) {
    await db.query('INSERT INTO order_items(order_id, product_id, quantity, price) VALUES($1,$2,$3,$4)', [order.id, it.product_id, it.quantity, it.price]);
  }
  return { order_id: order.id, total, currency: 'NPR', status: order.status };
}

async function listOrdersForUser(user_id) {
  const res = await db.query('SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC', [user_id]);
  return res.rows;
}

async function getOrderById(order_id) {
  const res = await db.query('SELECT * FROM orders WHERE id=$1', [order_id]);
  return res.rows[0];
}

async function setPaymentProviderTxn(order_id, provider_txn_id, provider_name) {
  await db.query('UPDATE orders SET payment_provider_txn=$1, payment_provider=$2 WHERE id=$3', [provider_txn_id, provider_name, order_id]);
}

async function setPaymentStatus(order_id, status) {
  await db.query('UPDATE orders SET payment_status=$1 WHERE id=$2', [status, order_id]);
}

module.exports = { createOrderFromCart, listOrdersForUser, getOrderById, setPaymentProviderTxn, setPaymentStatus };

module.exports = { createOrderFromCart, listOrdersForUser };

