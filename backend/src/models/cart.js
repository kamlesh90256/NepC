const db = require('../db');

async function ensureCartForUser(user_id) {
  const res = await db.query('SELECT * FROM carts WHERE user_id=$1', [user_id]);
  if (res.rows.length) return res.rows[0];
  const ins = await db.query('INSERT INTO carts(user_id) VALUES($1) RETURNING *', [user_id]);
  return ins.rows[0];
}

async function addItemToCart(user_id, product_id, quantity = 1) {
  const cart = await ensureCartForUser(user_id);
  // if item exists, update quantity
  const exists = await db.query('SELECT * FROM cart_items WHERE cart_id=$1 AND product_id=$2', [cart.id, product_id]);
  if (exists.rows.length) {
    const newQ = exists.rows[0].quantity + quantity;
    await db.query('UPDATE cart_items SET quantity=$1 WHERE id=$2', [newQ, exists.rows[0].id]);
    return { ...exists.rows[0], quantity: newQ };
  }
  const ins = await db.query('INSERT INTO cart_items(cart_id, product_id, quantity) VALUES($1,$2,$3) RETURNING *', [cart.id, product_id, quantity]);
  return ins.rows[0];
}

async function getCartByUser(user_id) {
  const cartRes = await db.query('SELECT * FROM carts WHERE user_id=$1', [user_id]);
  if (!cartRes.rows.length) return { items: [] };
  const cart = cartRes.rows[0];
  const itemsRes = await db.query(
    `SELECT ci.id, ci.product_id, ci.quantity, p.title, p.price FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.cart_id=$1`,
    [cart.id]
  );
  return { cart, items: itemsRes.rows };
}

async function removeCartItem(itemId) {
  await db.query('DELETE FROM cart_items WHERE id=$1', [itemId]);
}

async function clearCart(user_id) {
  const cartRes = await db.query('SELECT * FROM carts WHERE user_id=$1', [user_id]);
  if (!cartRes.rows.length) return;
  await db.query('DELETE FROM cart_items WHERE cart_id=$1', [cartRes.rows[0].id]);
}

module.exports = { ensureCartForUser, addItemToCart, getCartByUser, removeCartItem, clearCart };
