const db = require('../db');
const { validateNepalAddress } = require('../utils/localization');

async function createAddress(user_id, address_data) {
  if (!validateNepalAddress(address_data)) throw new Error('Invalid address data');
  const { region, district, municipality, ward, street } = address_data;
  const res = await db.query(
    'INSERT INTO addresses(user_id, region, district, municipality, ward, street) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',
    [user_id, region, district, municipality, ward, street]
  );
  return res.rows[0];
}

async function getAddressesForUser(user_id) {
  const res = await db.query('SELECT * FROM addresses WHERE user_id=$1 ORDER BY id DESC', [user_id]);
  return res.rows;
}

async function getAddressById(address_id) {
  const res = await db.query('SELECT * FROM addresses WHERE id=$1', [address_id]);
  return res.rows[0];
}

async function updateAddress(address_id, address_data) {
  if (!validateNepalAddress(address_data)) throw new Error('Invalid address data');
  const { region, district, municipality, ward, street } = address_data;
  await db.query(
    'UPDATE addresses SET region=$1, district=$2, municipality=$3, ward=$4, street=$5 WHERE id=$6',
    [region, district, municipality, ward, street, address_id]
  );
}

module.exports = { createAddress, getAddressesForUser, getAddressById, updateAddress };
