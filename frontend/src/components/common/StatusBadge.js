import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { getOrderStatusMeta, getPaymentStatusMeta } from '../../utils/orderStatus';

const StatusBadge = ({
  type = 'payment',
  status,
  prefix = '',
  suffix = '',
  showIcon = type === 'payment',
  style = {}
}) => {
  const normalized = String(status || 'pending').toLowerCase();
  const meta = type === 'order' ? getOrderStatusMeta(normalized) : getPaymentStatusMeta(normalized);

  const renderIcon = () => {
    if (!showIcon) return null;
    if (normalized === 'paid' || normalized === 'delivered' || normalized === 'confirmed') {
      return <CheckCircle2 size={13} />;
    }
    if (normalized === 'rejected' || normalized === 'failed' || normalized === 'cancelled') {
      return <XCircle size={13} />;
    }
    return <Clock size={13} />;
  };

  return (
    <span
      className={`badge ${meta.badgeClass}`}
      title={meta.description || meta.label}
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.border}`,
        padding: '4px 11px',
        borderRadius: '99px',
        fontSize: '0.76rem',
        fontWeight: 800,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        lineHeight: 1.25,
        whiteSpace: 'nowrap',
        ...style
      }}
    >
      {renderIcon()}
      <span>
        {prefix}
        {meta.label}
        {suffix}
      </span>
    </span>
  );
};

export default StatusBadge;
