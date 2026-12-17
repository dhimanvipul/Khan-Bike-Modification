const Razorpay = require('razorpay');
const crypto = require('crypto');

const isRazorpayConfigured = Boolean(
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET
);

let instance = null;

if (isRazorpayConfigured) {
  instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
  console.log('[Razorpay] Initialized with API credentials');
} else {
  console.log('[Razorpay] Credentials not configured. Simulated test mode available.');
}

const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  if (!process.env.RAZORPAY_KEY_SECRET) {
    // In test mode without secret key, verify dummy signature format
    return signature && signature.startsWith('sig_test_');
  }

  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
};

module.exports = {
  getRazorpayInstance: () => instance,
  isRazorpayConfigured: () => isRazorpayConfigured,
  verifyRazorpaySignature
};
