const db = require('../db');

// Full-text search on products
async function searchProducts(query, { limit = 20, offset = 0, category_id, min_price, max_price } = {}) {
  const where = [];
  const params = [query];
  let idx = 2;

  // Full-text search vector (PostgreSQL tsvector)
  where.push('(to_tsvector(\'english\', title) @@ plainto_tsquery(\'english\', $1) OR to_tsvector(\'english\', description) @@ plainto_tsquery(\'english\', $1))');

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

  const whereSQL = where.join(' AND ');
  params.push(limit);
  params.push(offset);

  const res = await db.query(
    `SELECT *, ts_rank(to_tsvector('english', title || ' ' || COALESCE(description, '')), plainto_tsquery('english', $1)) as relevance
     FROM products 
     WHERE ${whereSQL} 
     ORDER BY relevance DESC, created_at DESC 
     LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );
  return res.rows;
}

// Get related products (similar category, price range)
async function getRelatedProducts(product_id, limit = 5) {
  const res = await db.query(
    `SELECT p2.* FROM products p1 
     JOIN products p2 ON p2.category_id = p1.category_id AND p2.id != p1.id 
     WHERE p1.id = $1 
     ORDER BY ABS(p1.price - p2.price), p2.created_at DESC 
     LIMIT $2`,
    [product_id, limit]
  );
  return res.rows;
}

module.exports = { searchProducts, getRelatedProducts };
