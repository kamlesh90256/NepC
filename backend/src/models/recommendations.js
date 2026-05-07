const db = require('../db');

// Simple recommendation engine based on product views, ratings, and category
async function getRecommendedProducts(user_id, limit = 10) {
  // Find user's past orders to get categories they prefer
  const userOrdersRes = await db.query(
    `SELECT DISTINCT p.category_id FROM order_items oi 
     JOIN products p ON p.id = oi.product_id 
     JOIN orders o ON o.id = oi.order_id 
     WHERE o.user_id = $1`,
    [user_id]
  );
  
  if (userOrdersRes.rows.length === 0) {
    // Return top-rated products if no order history
    const res = await db.query(
      `SELECT p.*, AVG(r.rating) as avg_rating 
       FROM products p 
       LEFT JOIN reviews r ON r.product_id = p.id 
       GROUP BY p.id 
       ORDER BY avg_rating DESC, p.created_at DESC 
       LIMIT $1`,
      [limit]
    );
    return res.rows;
  }

  const categoryIds = userOrdersRes.rows.map(row => row.category_id);
  const placeholders = categoryIds.map((_, i) => `$${i + 2}`).join(',');
  
  const res = await db.query(
    `SELECT p.*, AVG(r.rating) as avg_rating 
     FROM products p 
     LEFT JOIN reviews r ON r.product_id = p.id 
     WHERE p.category_id IN (${placeholders}) 
     GROUP BY p.id 
     ORDER BY avg_rating DESC, p.created_at DESC 
     LIMIT $1`,
    [limit, ...categoryIds]
  );
  return res.rows;
}

// Trending products (based on recent orders)
async function getTrendingProducts(limit = 10) {
  const res = await db.query(
    `SELECT p.id, p.title, p.price, COUNT(oi.id) as order_count 
     FROM products p 
     JOIN order_items oi ON oi.product_id = p.id 
     GROUP BY p.id 
     ORDER BY order_count DESC, p.created_at DESC 
     LIMIT $1`,
    [limit]
  );
  return res.rows;
}

module.exports = { getRecommendedProducts, getTrendingProducts };
