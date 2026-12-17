import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const SiteContext = createContext();

export const SiteProvider = ({ children }) => {
  const [siteContent, setSiteContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSiteContent = async () => {
    try {
      const res = await api.get('/content');
      if (res.success && res.content) {
        setSiteContent(res.content);
      }
    } catch (err) {
      console.error('Failed to load site content', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSiteContent();
  }, []);

  // Normalize WhatsApp number (remove +, spaces, brackets, dashes; prefix 91 for 10-digit Indian numbers)
  const getCleanWhatsAppNumber = () => {
    const raw = (siteContent?.whatsappSettings?.phoneNumber || siteContent?.contact?.whatsappNumber || '919416256788');
    const digits = raw.replace(/[^0-9]/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits || '919416256788';
  };

  const whatsappDefaultMessage =
    siteContent?.whatsappSettings?.defaultMessage?.trim() ||
    'Hi Khan Bike Modification, I would like to inquire about motorcycle accessories and custom modification services.';

  return (
    <SiteContext.Provider
      value={{
        siteContent,
        loading,
        whatsappNumber: getCleanWhatsAppNumber(),
        whatsappDefaultMessage,
        refreshContent: fetchSiteContent
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => useContext(SiteContext);
