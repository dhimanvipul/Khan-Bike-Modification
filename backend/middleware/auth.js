const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'kbm_secure_jwt_secret_token_key_2026_super_bike';

const normalizeMobile = (mobile) => {
  const digits = String(mobile || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const generateCustomerToken = ({ mobile, orderNumbers = [], scope = 'session_orders' }) => {
  const cleanMobile = normalizeMobile(mobile);
  const cleanOrders = Array.from(
    new Set((orderNumbers || []).map((o) => String(o || '').trim()).filter(Boolean))
  ).slice(0, 50);

  return jwt.sign(
    {
      type: 'customer_orders',
      scope: scope === 'verified_phone' ? 'verified_phone' : 'session_orders',
      mobile: cleanMobile,
      orderNumbers: cleanOrders
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

const decodeCustomerTokenFromReq = (req) => {
  const rawToken =
    req.headers['x-customer-token'] ||
    (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null);

  if (!rawToken) return null;

  try {
    const decoded = jwt.verify(rawToken, JWT_SECRET);
    if (decoded && decoded.type === 'customer_orders') {
      return decoded;
    }
    return null;
  } catch (err) {
    return null;
  }
};

const decodeAdminFromReq = async (req) => {
  if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
    return null;
  }
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id) return null;
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin || !admin.isActive) return null;
    if ((decoded.tokenVersion ?? 0) !== (admin.tokenVersion ?? 0)) return null;
    return admin;
  } catch (err) {
    return null;
  }
};

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account not found' });
      }

      if (!admin.isActive) {
        return res.status(403).json({ success: false, message: 'Admin account is deactivated' });
      }

      if ((decoded.tokenVersion ?? 0) !== (admin.tokenVersion ?? 0)) {
        return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
      }

      req.admin = admin;
      next();
    } catch (error) {
      console.error('[Auth Error]:', error.message);
      return res.status(401).json({ success: false, message: 'Invalid or expired authorization token' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const canCustomerAccessOrder = (customerToken, order) => {
  if (!customerToken || !order) return false;
  const orderNum = String(order.orderNumber || '').toUpperCase();
  const tokenOrders = Array.isArray(customerToken.orderNumbers)
    ? customerToken.orderNumbers.map((n) => String(n).toUpperCase())
    : [];

  if (tokenOrders.includes(orderNum)) return true;

  if (
    customerToken.scope === 'verified_phone' &&
    customerToken.mobile &&
    normalizeMobile(order.customer?.mobile) === customerToken.mobile
  ) {
    return true;
  }

  return false;
};

module.exports = {
  protectAdmin,
  normalizeMobile,
  generateCustomerToken,
  decodeCustomerTokenFromReq,
  decodeAdminFromReq,
  canCustomerAccessOrder
};
