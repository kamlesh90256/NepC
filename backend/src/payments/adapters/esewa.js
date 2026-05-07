// eSewa adapter - Real Integration
const https = require('https');
const querystring = require('querystring');

const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST';
const ESEWA_MERCHANT_SECRET = process.env.ESEWA_MERCHANT_SECRET || '';
// Use UAT (sandbox) for testing, production: https://esewa.com.np/api/v1/
const ESEWA_API_URL = process.env.NODE_ENV === 'production' 
  ? 'https://esewa.com.np/api/v1'
  : 'https://uat.esewa.com.np/epay/api/v1';

async function createPayment({ orderId, amount, return_url }) {
  try {
    // Build eSewa payment request params
    const params = {
      amt: Math.round(amount),
      psc: 0,
      pdc: 0,
      txAmt: 0,
      tAmt: Math.round(amount),
      pid: orderId,
      scd: ESEWA_MERCHANT_CODE,
      su: return_url || 'http://localhost:3000/checkout/success',
      fu: 'http://localhost:3000/checkout/failed',
    };

    const queryStr = querystring.stringify(params);
    const payment_url = `${ESEWA_API_URL}/epay?${queryStr}`;

    return {
      provider: 'esewa',
      provider_txn_id: orderId,
      payment_url: payment_url,
    };
  } catch (error) {
    console.error('eSewa createPayment error:', error.message);
    throw new Error(`Failed to create eSewa payment: ${error.message}`);
  }
}

async function verifyPayment({ provider_txn_id, oid, amt }) {
  try {
    // eSewa verification endpoint
    const payload = querystring.stringify({
      oid: provider_txn_id || oid,
      amt: amt,
      scd: ESEWA_MERCHANT_CODE,
    });

    return new Promise((resolve, reject) => {
      const url = new URL(ESEWA_API_URL + '/verify');
      const options = {
        hostname: url.hostname,
        path: '/epay/api/v1/verify',
        method: 'GET',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      };

      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          const success = data.includes('Success');
          resolve({ success, provider_txn_id: provider_txn_id || oid });
        });
      });

      req.on('error', reject);
      req.write(payload);
      req.end();
    });
  } catch (error) {
    console.error('eSewa verifyPayment error:', error.message);
    throw new Error(`Failed to verify eSewa payment: ${error.message}`);
  }
}

module.exports = { createPayment, verifyPayment };
