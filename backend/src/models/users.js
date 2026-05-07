const db = require('../db');
const bcrypt = require('bcryptjs');

async function ensureRole(name) {
  const res = await db.query('SELECT id FROM roles WHERE name=$1', [name]);
  if (res.rows.length) return res.rows[0].id;
  const ins = await db.query('INSERT INTO roles(name) VALUES($1) RETURNING id', [name]);
  return ins.rows[0].id;
}

async function createUser({ email, phone, password, full_name, role = 'Customer' }) {
  const roleId = await ensureRole(role);
  const hash = password ? await bcrypt.hash(password, 10) : null;
  const res = await db.query(
    `INSERT INTO users(email, phone, password_hash, role_id, full_name) VALUES($1,$2,$3,$4,$5) RETURNING id,email,phone,full_name,role_id`,
    [email, phone, hash, roleId, full_name]
  );
  return res.rows[0];
}

async function findByEmail(email) {
  const res = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  return res.rows[0];
}

async function findByPhone(phone) {
  const res = await db.query('SELECT * FROM users WHERE phone=$1', [phone]);
  return res.rows[0];
}

async function verifyPassword(user, password) {
  if (!user || !user.password_hash) return false;
  return bcrypt.compare(password, user.password_hash);
}

async function listUsers(limit = 100) {
  const res = await db.query('SELECT u.id, u.email, u.phone, u.full_name, r.name as role FROM users u LEFT JOIN roles r ON u.role_id = r.id ORDER BY u.created_at DESC LIMIT $1', [limit]);
  return res.rows;
}

async function setRole(user_id, roleName) {
  const roleId = await ensureRole(roleName);
  await db.query('UPDATE users SET role_id=$1 WHERE id=$2', [roleId, user_id]);
}

module.exports = { createUser, findByEmail, findByPhone, verifyPassword, listUsers, setRole };

