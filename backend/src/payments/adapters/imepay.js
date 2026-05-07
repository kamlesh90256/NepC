// IME Pay adapter - Real Integration
const https = require('https');

const IMEPAY_MERCHANT_CODE = process.env.IMEPAY_MERCHANT_CODE || 'TESTMERCHANT';
const IMEPAY_API_KEY = process.env.IMEPAY_API_KEY || 'test_key_imepay';
const IMEPAY_API_URL = 'https://payment.imepay.com.np';

async function makeRequest(path, method, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(IMEPAY_API_URL + path);
    const payload = JSON.stringify(body);
    
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Authorization': `Bearer ${IMEPAY_API_KEY}`,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function createPayment({ orderId, amount, return_url }) {
  try {
    const payload = {
      merchant_code: IMEPAY_MERCHANT_CODE,
      amount: Math.round(amount),
      reference_id: orderId,
      remarks: `Order ${orderId}`,
      return_url: return_url || 'http://localhost:3000/checkout/success',
      cancel_url: 'http://localhost:3000/checkout/failed',
    };

    const response = await makeRequest('/api/payment/initiate', 'POST', payload);
    
    if (response.status === 200 && response.data.success && response.data.data && response.data.data.token) {
      return {
        provider: 'imepay',
        provider_txn_id: response.data.data.token,
        payment_url: `${IMEPAY_API_URL}/pay?token=${response.data.data.token}`,
      };
    }
    
    throw new Error(`IME Pay API error: ${response.data.message || 'Unknown error'}`);
  } catch (error) {
    console.error('IME Pay createPayment error:', error.message);
    throw new Error(`Failed to create IME Pay payment: ${error.message}`);
  }
}

async function verifyPayment({ provider_txn_id }) {
  try {
    const payload = {
      merchant_code: IMEPAY_MERCHANT_CODE,
      token: provider_txn_id,
    };

    const response = await makeRequest('/api/payment/verify', 'POST', payload);
    
    if (response.status === 200 && response.data.success) {
      return { success: true, provider_txn_id };
    }
    
    throw new Error(`IME Pay verification failed: ${response.data.message || 'Unknown error'}`);
  } catch (error) {
    console.error('IME Pay verifyPayment error:', error.message);
    throw new Error(`Failed to verify IME Pay payment: ${error.message}`);
  }
}

module.exports = { createPayment, verifyPayment };
