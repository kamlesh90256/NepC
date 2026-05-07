const db = require('../db');

async function createProduct({ seller_id, category_id, title, description, price, currency = 'NPR', stock = 0 }) {
  const res = await db.query(
    `INSERT INTO products(seller_id, category_id, title, description, price, currency, stock) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [seller_id, category_id, title, description, price, currency, stock]
  );
  return res.rows[0];
}

async function getProductById(id) {
  const res = await db.query('SELECT * FROM products WHERE id=$1', [id]);
  return res.rows[0];
}

async function listProducts({ q, category_id, min_price, max_price, limit = 20, offset = 0, sort }) {
  const where = [];
  const params = [];
  let idx = 1;
  if (q) {
    where.push(`(title ILIKE '%' || $${idx} || '%' OR description ILIKE '%' || $${idx} || '%')`);
    params.push(q);
    idx++;
  }
  if (category_id) {
    where.push(`category_id = $${idx}`);
    params.push(category_id);
    idx++;
  }
  if (min_price) {
    where.push(`price >= $${idx}`);
    params.push(min_price);
    idx++;
  }
  if (max_price) {
    where.push(`price <= $${idx}`);
    params.push(max_price);
    idx++;
  }
  const whereSQL = where.length ? 'WHERE ' + where.join(' AND ') : '';
  let orderSQL = '';
  if (sort === 'price_asc') orderSQL = 'ORDER BY price ASC';
  else if (sort === 'price_desc') orderSQL = 'ORDER BY price DESC';
  else orderSQL = 'ORDER BY created_at DESC';

  params.push(limit);
  params.push(offset);
  const sql = `SELECT * FROM products ${whereSQL} ${orderSQL} LIMIT $${idx} OFFSET $${idx + 1}`;
  const res = await db.query(sql, params);
  return res.rows;
}

module.exports = { createProduct, getProductById, listProducts };
