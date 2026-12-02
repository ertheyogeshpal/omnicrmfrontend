/**
 * Communication helper utilities for direct calling, WhatsApp messaging, and emailing.
 */

export const getCleanPhone = (phone) => {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  // Default to India country code 91 if standard 10-digit number
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

export const getTelLink = (phone) => {
  if (!phone) return '#';
  return `tel:${String(phone).replace(/\s+/g, '')}`;
};

export const getWhatsAppLink = (phone, name = '', service = '') => {
  const clean = getCleanPhone(phone);
  if (!clean) return '#';
  const text = encodeURIComponent(
    `Hello ${name || 'Sir/Madam'}, I am contacting you regarding your inquiry for ${service || 'our service'}.`
  );
  return `https://wa.me/${clean}?text=${text}`;
};

export const getMailLink = (email, name = '', service = '') => {
  if (!email) return '#';
  const subject = encodeURIComponent(`Regarding your inquiry for ${service || 'our service'}`);
  const body = encodeURIComponent(
    `Hello ${name || 'Sir/Madam'},\n\nThank you for reaching out regarding ${service || 'our service'}.\n\nBest regards,`
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
};
