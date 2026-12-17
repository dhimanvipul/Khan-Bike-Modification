/**
 * Shared WhatsApp Checkout helpers for Khan Bike Modification.
 * Always derives totals and line items strictly from the backend-verified order object.
 * Does NOT expose UPI ID, QR code, or payment links on the customer website—Admin shares them in WhatsApp.
 */

export const DEFAULT_KBM_WHATSAPP = '919416256788';

export const normalizePhone = (raw) => {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || DEFAULT_KBM_WHATSAPP;
};

export const formatOrderAddress = (order, fallbackWorkshopAddress = '') => {
  if (!order) return '';
  if (order.fulfilmentType === 'delivery') {
    const addr = order.shippingAddress || {};
    return [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');
  }
  return `Workshop Pickup (${fallbackWorkshopAddress || 'Khan Bike Modification Workshop'})`;
};

export const buildWhatsAppOrderPaymentMessage = ({ order, siteContent }) => {
  if (!order) return '';

  const workshopAddress = siteContent?.contact?.address || 'Khan Bike Modification Workshop';
  const addressText = formatOrderAddress(order, workshopAddress);

  const itemsText = (order.items || [])
    .map(
      (item) =>
        `${item.name} × ${item.quantity} = ₹${Number(item.lineTotal || 0).toLocaleString('en-IN')}`
    )
    .join('\n');

  const lines = [
    'Hello Khan Bike Modification!',
    '',
    'I want to place an order. Here are my order details:',
    '',
    `Order ID: ${order.orderNumber}`,
    '',
    `Customer Name: ${order.customer?.name || ''}`,
    '',
    `Phone Number: ${order.customer?.mobile || ''}`,
    '',
    `Delivery Address: ${addressText}`,
    '',
    'Order Details:',
    itemsText,
    '',
    `Subtotal: ₹${Number(order.subtotal || 0).toLocaleString('en-IN')}`,
    '',
    `Delivery Charges: ₹${Number(order.deliveryCharges || 0).toLocaleString('en-IN')}`,
    '',
    `Total Amount: ₹${Number(order.finalTotal || 0).toLocaleString('en-IN')}`,
    '',
    'Please share your UPI ID or UPI QR Code so that I can complete the payment.',
    '',
    'After making the payment, I will send the payment screenshot or UTR number here for verification.',
    '',
    'Thank you!'
  ];

  return lines.join('\n');
};

export const buildWhatsAppCheckoutUrl = ({ whatsappNumber, order, siteContent }) => {
  const cleanNumber = normalizePhone(whatsappNumber || DEFAULT_KBM_WHATSAPP);
  const message = buildWhatsAppOrderPaymentMessage({ order, siteContent });
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

export const buildWhatsAppOrderSupportUrl = ({ whatsappNumber, order }) => {
  const cleanNumber = normalizePhone(whatsappNumber || DEFAULT_KBM_WHATSAPP);
  if (!order) {
    return `https://wa.me/${cleanNumber}`;
  }
  const message = [
    'Hello Khan Bike Modification!',
    '',
    `I have an inquiry regarding my order:`,
    `Order ID: ${order.orderNumber}`,
    `Customer: ${order.customer?.name || ''}`,
    `Total Amount: ₹${Number(order.finalTotal || 0).toLocaleString('en-IN')}`,
    `Payment Status: ${String(order.paymentStatus || 'pending').toUpperCase()}`,
    `Order Status: ${String(order.orderStatus || 'pending').toUpperCase()}`,
    '',
    'Please assist me with an update on this order.'
  ].join('\n');

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};
