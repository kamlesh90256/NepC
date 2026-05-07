// Nepal localization utilities

const NEPAL_REGIONS = ['Central', 'Eastern', 'Western', 'Mid-Western', 'Far-Western'];
const NEPAL_DISTRICTS = {
  Central: ['Kathmandu', 'Bhaktapur', 'Lalitpur'],
  Eastern: ['Morang', 'Sunsari', 'Dhankuta'],
  Western: ['Pokhara', 'Kaski', 'Baglung'],
  'Mid-Western': ['Nepalganj', 'Banke'],
  'Far-Western': ['Dhangadhi', 'Kailali'],
};

// Multi-language support (i18n stub)
const translations = {
  en: {
    welcome: 'Welcome to NepC',
    cart_empty: 'Your cart is empty',
    order_confirmed: 'Order confirmed',
    payment_pending: 'Payment pending',
  },
  ne: {
    welcome: 'NepC मा स्वागत छ',
    cart_empty: 'तपाईंको कार्ट खाली छ',
    order_confirmed: 'आदेश पुष्टि भयो',
    payment_pending: 'भुगतान प्रतीक्षमा छ',
  },
};

function getTranslation(key, language = 'en') {
  return translations[language]?.[key] || translations.en[key] || key;
}

// Currency formatting (NPR)
function formatPrice(price, currency = 'NPR', language = 'en') {
  const formatted = new Intl.NumberFormat(language === 'ne' ? 'ne-NP' : 'en-US', {
    style: 'currency',
    currency: currency,
  }).format(price);
  return formatted;
}

// Nepal region/district validation
function validateNepalAddress({ region, district, municipality, ward, street }) {
  if (!region || !NEPAL_REGIONS.includes(region)) return false;
  if (!district || !NEPAL_DISTRICTS[region]?.includes(district)) return false;
  if (!municipality || !street) return false;
  return true;
}

module.exports = {
  NEPAL_REGIONS,
  NEPAL_DISTRICTS,
  getTranslation,
  formatPrice,
  validateNepalAddress,
};
