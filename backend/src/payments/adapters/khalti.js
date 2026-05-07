// Khalti adapter - Real Integration
const https = require('https');

const KHALTI_API_URL = 'https://khalti.com/api/v2';
const KHALTI_PUBLIC_KEY = process.env.KHALTI_PUBLIC_KEY || 'test_public_key_dc74e0fd57cb46cd93832722e0e614f9';
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || 'test_secret_key_dc74e0fd57cb46cd93832722e0e614f9';

async function makeRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(KHALTI_API_URL + path);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Authorization': `Key ${KHALTI_SECRET_KEY}`,
        'Content-Type': 'application/json',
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
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function createPayment({ orderId, amount, return_url }) {
  try {
    const payload = {
      public_key: KHALTI_PUBLIC_KEY,
      transaction_uuid: orderId,
      description: `Order ${orderId}`,
      amount: Math.round(amount * 100), // Khalti expects amount in paisa
      return_url: return_url || 'http://localhost:3000/checkout/success',
    };

    const response = await makeRequest('POST', '/epayment/initiate/', payload);
    
    if (response.status === 201 && response.data.payment_url) {
      return {
        provider: 'khalti',
        provider_txn_id: response.data.transaction_uuid,
        payment_url: response.data.payment_url,
      };
    }
    
    throw new Error(`Khalti API error: ${response.data.detail || 'Unknown error'}`);
  } catch (error) {
    console.error('Khalti createPayment error:', error.message);
    throw new Error(`Failed to create Khalti payment: ${error.message}`);
  }
}

async function verifyPayment({ provider_txn_id }) {
  try {
    const response = await makeRequest('POST', '/epayment/complete/', {
      transaction_uuid: provider_txn_id,
    });
    
    if (response.status === 200) {
      return { success: true, provider_txn_id };
    }
    
    throw new Error(`Khalti verification failed: ${response.data.detail || 'Unknown error'}`);
  } catch (error) {
    console.error('Khalti verifyPayment error:', error.message);
    throw new Error(`Failed to verify Khalti payment: ${error.message}`);
  }
}

module.exports = { createPayment, verifyPayment };
