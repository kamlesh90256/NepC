const db = require('../db');

async function initiateReturn(order_id, user_id, reason) {
  const orderRes = await db.query('SELECT total FROM orders WHERE id=$1', [order_id]);
  if (!orderRes.rows.length) throw new Error('Order not found');
  const refund_amount = orderRes.rows[0].total;
  const res = await db.query(
    'INSERT INTO returns(order_id, user_id, reason, refund_amount) VALUES($1,$2,$3,$4) RETURNING *',
    [order_id, user_id, reason, refund_amount]
  );
  return res.rows[0];
}

async function getReturnById(return_id) {
  const res = await db.query('SELECT * FROM returns WHERE id=$1', [return_id]);
  return res.rows[0];
}

async function listReturnsForUser(user_id) {
  const res = await db.query('SELECT * FROM returns WHERE user_id=$1 ORDER BY created_at DESC', [user_id]);
  return res.rows;
}

async function approveReturn(return_id) {
  const retRes = await db.query('SELECT * FROM returns WHERE id=$1', [return_id]);
  if (!retRes.rows.length) throw new Error('Return not found');
  const ret = retRes.rows[0];
  await db.query('UPDATE returns SET status=$1, completed_at=now() WHERE id=$2', ['approved', return_id]);
  // In production: trigger refund via payment gateway
  return ret;
}

async function rejectReturn(return_id) {
  await db.query('UPDATE returns SET status=$1, completed_at=now() WHERE id=$2', ['rejected', return_id]);
}

module.exports = { initiateReturn, getReturnById, listReturnsForUser, approveReturn, rejectReturn };
