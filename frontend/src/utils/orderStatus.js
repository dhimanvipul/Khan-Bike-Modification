export const PAYMENT_STATUS_META = {
  pending: {
    label: 'Pending',
    description: 'Payment has not yet been verified by Admin',
    bg: '#FFFBEB',
    color: '#B45309',
    border: '#FDE68A',
    badgeClass: 'badge-warning'
  },
  paid: {
    label: 'Paid',
    description: 'Admin has successfully verified payment',
    bg: '#ECFDF5',
    color: '#047857',
    border: '#A7F3D0',
    badgeClass: 'badge-success'
  },
  rejected: {
    label: 'Rejected',
    description: 'Admin rejected the submitted payment proof',
    bg: '#FEF2F2',
    color: '#B91C1C',
    border: '#FECACA',
    badgeClass: 'badge-danger'
  },
  failed: {
    label: 'Failed',
    description: 'Payment attempt failed',
    bg: '#FEF2F2',
    color: '#B91C1C',
    border: '#FECACA',
    badgeClass: 'badge-danger'
  },
  refunded: {
    label: 'Refunded',
    description: 'Payment has been refunded',
    bg: '#EFF6FF',
    color: '#1D4ED8',
    border: '#BFDBFE',
    badgeClass: 'badge-neutral'
  }
};

export const ORDER_STATUS_META = {
  pending: {
    label: 'Pending',
    bg: '#FFFBEB',
    color: '#B45309',
    border: '#FDE68A',
    badgeClass: 'badge-warning'
  },
  confirmed: {
    label: 'Confirmed',
    bg: '#ECFDF5',
    color: '#047857',
    border: '#A7F3D0',
    badgeClass: 'badge-success'
  },
  processing: {
    label: 'Processing',
    bg: '#EFF6FF',
    color: '#1D4ED8',
    border: '#BFDBFE',
    badgeClass: 'badge-neutral'
  },
  ready_for_pickup: {
    label: 'Ready for Pickup',
    bg: '#F0FDFA',
    color: '#0F766E',
    border: '#99F6E4',
    badgeClass: 'badge-success'
  },
  shipped: {
    label: 'Shipped',
    bg: '#EEF2FF',
    color: '#4338CA',
    border: '#C7D2FE',
    badgeClass: 'badge-neutral'
  },
  delivered: {
    label: 'Delivered',
    bg: '#ECFDF5',
    color: '#065F46',
    border: '#6EE7B7',
    badgeClass: 'badge-success'
  },
  cancelled: {
    label: 'Cancelled',
    bg: '#FEF2F2',
    color: '#B91C1C',
    border: '#FECACA',
    badgeClass: 'badge-danger'
  }
};

export const getPaymentStatusMeta = (status) => {
  const key = String(status || 'pending').toLowerCase();
  return PAYMENT_STATUS_META[key] || PAYMENT_STATUS_META.pending;
};

export const getOrderStatusMeta = (status) => {
  const key = String(status || 'pending').toLowerCase();
  return ORDER_STATUS_META[key] || {
    label: key.replace(/_/g, ' '),
    bg: '#F3F4F6',
    color: '#374151',
    border: '#E5E7EB',
    badgeClass: 'badge-neutral'
  };
};

export const formatPaymentMethodLabel = (method) => {
  switch (method) {
    case 'whatsapp_upi':
      return 'WhatsApp + UPI';
    case 'cod':
      return 'Cash on Delivery';
    case 'pay_at_shop':
      return 'Pay at Workshop';
    case 'razorpay':
      return 'Online (Historical)';
    default:
      return String(method || 'WhatsApp + UPI').replace(/_/g, ' ').toUpperCase();
  }
};

export const ORDER_TIMELINE_STEPS = [
  { key: 'pending', title: 'Order Placed', subtitle: 'Awaiting confirmation' },
  { key: 'confirmed', title: 'Confirmed', subtitle: 'Order & payment verified' },
  { key: 'processing', title: 'Processing', subtitle: 'Accessories being prepared' },
  { key: 'shipped', title: 'Shipped / Ready', subtitle: 'Dispatched or ready at workshop' },
  { key: 'delivered', title: 'Delivered', subtitle: 'Completed & handed over' }
];

export const getTimelineStepIndex = (orderStatus) => {
  switch (orderStatus) {
    case 'pending':
      return 0;
    case 'confirmed':
      return 1;
    case 'processing':
      return 2;
    case 'ready_for_pickup':
    case 'shipped':
      return 3;
    case 'delivered':
      return 4;
    default:
      return -1;
  }
};
