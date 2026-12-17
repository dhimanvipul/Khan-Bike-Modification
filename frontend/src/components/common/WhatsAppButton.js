import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

const WhatsAppButton = ({ customMessage, productName, selectedOption, price }) => {
  const { siteContent, whatsappNumber } = useSite();

  const generateMessage = () => {
    if (customMessage) {
      return customMessage;
    }

    if (productName) {
      const priceText = price ? ` (Price: ₹${price.toLocaleString('en-IN')})` : '';
      return `Hi Khan Bike Modification, I am interested in "${productName}"${priceText}. Please share more details.`;
    }

    return (
      siteContent?.whatsappSettings?.defaultMessage ||
      'Hi Khan Bike Modification, I would like to inquire about motorcycle accessories and custom modification services.'
    );
  };

  const message = generateMessage();
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-floating-btn"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      id="whatsapp-chat-button"
    >
      <span className="whatsapp-tooltip">Chat with us on WhatsApp</span>
      <MessageCircle size={32} />
    </a>
  );
};

export default WhatsAppButton;
