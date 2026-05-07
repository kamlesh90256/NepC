const db = require('../db');

// Referral system
async function createReferralCode(user_id) {
  const code = Math.random().toString(36).substring(2, 10).toUpperCase();
  await db.query('UPDATE users SET referral_code=$1 WHERE id=$2', [code, user_id]);
  return code;
}

async function applyReferral(referrer_code, new_user_id) {
  const referrer = await db.query('SELECT id FROM users WHERE referral_code=$1', [referrer_code]);
  if (!referrer.rows.length) throw new Error('Invalid referral code');
  // Record referral (could add a referral_credits table in production)
  return referrer.rows[0].id;
}

// Notification stubs for SMS/Email
async function sendSMS(phone, message) {
  console.log(`[SMS to ${phone}] ${message}`);
  // In production: integrate with eSewa/Khalti SMS or Nepal SMS provider (Sparrow, Chikitsok, etc)
  return { success: true, phone };
}

async function sendEmail(email, subject, body) {
  console.log(`[Email to ${email}] ${subject}: ${body}`);
  // In production: use AWS SES or SendGrid
  return { success: true, email };
}

// Send order notifications
async function notifyOrderCreated(order_id, user_email, user_phone, language = 'en') {
  const msg = language === 'ne' ? 'आपका आदेश बनाया गया है।' : 'Your order has been created.';
  await sendEmail(user_email, 'Order Confirmation', msg);
  await sendSMS(user_phone, msg);
}

async function notifyPaymentSuccessful(order_id, user_email, user_phone, language = 'en') {
  const msg = language === 'ne' ? 'भुगतान सफल हुआ।' : 'Payment successful.';
  await sendEmail(user_email, 'Payment Confirmed', msg);
  await sendSMS(user_phone, msg);
}

async function notifyDeliveryStatus(order_id, user_email, user_phone, status, language = 'en') {
  const statusMsg = {
    pending: language === 'ne' ? 'प्रतीक्षमा में' : 'Pending',
    in_transit: language === 'ne' ? 'पारगमन में' : 'In transit',
    delivered: language === 'ne' ? 'वितरित' : 'Delivered',
  }[status] || status;
  
  const msg = `${language === 'ne' ? 'आपके आदेश की स्थिति:' : 'Order status:'} ${statusMsg}`;
  await sendEmail(user_email, 'Delivery Update', msg);
  await sendSMS(user_phone, msg);
}

module.exports = {
  createReferralCode,
  applyReferral,
  sendSMS,
  sendEmail,
  notifyOrderCreated,
  notifyPaymentSuccessful,
  notifyDeliveryStatus,
};
