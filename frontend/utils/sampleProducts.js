function createSampleImage(title, category, accent) {
  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${title}">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.12"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#grad)"/>
      <circle cx="660" cy="120" r="160" fill="rgba(255,255,255,0.08)"/>
      <circle cx="140" cy="650" r="190" fill="rgba(255,255,255,0.05)"/>
      <rect x="80" y="80" width="640" height="640" rx="48" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.18)"/>
      <rect x="130" y="140" width="540" height="76" rx="26" fill="rgba(255,255,255,0.16)"/>
      <text x="170" y="191" fill="#ffffff" font-size="42" font-family="Arial, Helvetica, sans-serif" font-weight="700">${category}</text>
      <rect x="130" y="260" width="540" height="240" rx="40" fill="url(#accent)"/>
      <text x="400" y="375" text-anchor="middle" fill="#ffffff" font-size="120" font-family="Arial, Helvetica, sans-serif" font-weight="800">${initials}</text>
      <text x="400" y="440" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-size="28" font-family="Arial, Helvetica, sans-serif">Sample product image</text>
      <rect x="130" y="540" width="260" height="84" rx="24" fill="rgba(255,255,255,0.14)"/>
      <text x="260" y="593" text-anchor="middle" fill="#ffffff" font-size="28" font-family="Arial, Helvetica, sans-serif" font-weight="700">Marketplace Ready</text>
      <rect x="420" y="540" width="250" height="84" rx="24" fill="rgba(255,255,255,0.1)"/>
      <text x="545" y="593" text-anchor="middle" fill="#ffffff" font-size="24" font-family="Arial, Helvetica, sans-serif">${accent}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const sampleProducts = [
  {
    id: 'everest-air-laptop',
    title: 'Everest Air Laptop 14"',
    description: 'Slim productivity laptop with all-day battery life, ideal for students, creators, and remote work.',
    price: 84999,
    stock: 18,
    currency: 'NPR',
    category: 'Electronics',
    seller: 'Himalayan Tech Hub',
    rating: 4.8,
    reviews: 124,
    badge: 'Best Seller',
    accent: 'from-sky-500 to-cyan-400',
    highlight: 'Free delivery in Kathmandu Valley',
    image: createSampleImage('Everest Air Laptop 14"', 'Electronics', 'Sky Edition'),
  },
  {
    id: 'aarya-noise-canceling-headphones',
    title: 'Aarya Noise-Canceling Headphones',
    description: 'Comfort-first wireless headphones with rich sound and reliable noise cancellation for daily use.',
    price: 12999,
    stock: 41,
    currency: 'NPR',
    category: 'Audio',
    seller: 'SoundLine Nepal',
    rating: 4.7,
    reviews: 86,
    badge: 'New Arrival',
    accent: 'from-violet-500 to-fuchsia-500',
    highlight: '30-day easy returns',
    image: createSampleImage('Aarya Headphones', 'Audio', 'Noise Canceling'),
  },
  {
    id: 'pasal-smart-watch',
    title: 'Pasal Smart Watch Pro',
    description: 'Fitness-focused smartwatch with heart-rate tracking, call alerts, and a bright AMOLED display.',
    price: 15999,
    stock: 26,
    currency: 'NPR',
    category: 'Wearables',
    seller: 'Pulse Nepal',
    rating: 4.6,
    reviews: 58,
    badge: 'Trending',
    accent: 'from-emerald-500 to-teal-400',
    highlight: 'Works with Android and iPhone',
    image: createSampleImage('Pasal Smart Watch Pro', 'Wearables', 'Fitness Focused'),
  },
  {
    id: 'sajilo-airfryer-5l',
    title: 'Sajilo Air Fryer 5L',
    description: 'Compact kitchen companion for quick, healthy meals with precise temperature control.',
    price: 11499,
    stock: 13,
    currency: 'NPR',
    category: 'Home & Kitchen',
    seller: 'Urban Kitchen Nepal',
    rating: 4.9,
    reviews: 42,
    badge: 'Top Rated',
    accent: 'from-amber-500 to-orange-400',
    highlight: 'Cash on delivery available',
    image: createSampleImage('Sajilo Air Fryer 5L', 'Home', 'Kitchen Ready'),
  },
  {
    id: 'naya-running-shoes',
    title: 'Naya Running Shoes',
    description: 'Lightweight everyday runners with responsive cushioning and durable grip for city streets.',
    price: 6999,
    stock: 34,
    currency: 'NPR',
    category: 'Fashion',
    seller: 'Stride Nepal',
    rating: 4.5,
    reviews: 91,
    badge: 'Limited Stock',
    accent: 'from-rose-500 to-pink-400',
    highlight: 'Available in multiple sizes',
    image: createSampleImage('Naya Running Shoes', 'Fashion', 'Everyday Run'),
  },
  {
    id: 'swasthya-skincare-set',
    title: 'Swasthya Skincare Set',
    description: 'A simple morning and night routine bundle curated for clean, balanced skin care.',
    price: 4599,
    stock: 57,
    currency: 'NPR',
    category: 'Beauty',
    seller: 'Glow House',
    rating: 4.8,
    reviews: 73,
    badge: 'Curated Bundle',
    accent: 'from-slate-600 to-slate-400',
    highlight: 'Dermatologist-friendly ingredients',
    image: createSampleImage('Swasthya Skincare Set', 'Beauty', 'Daily Routine'),
  },
];

export const sampleCategories = [
  { name: 'Electronics', count: '1.2k+', description: 'Laptops, phones, and accessories' },
  { name: 'Fashion', count: '2.8k+', description: 'Daily wear and lifestyle essentials' },
  { name: 'Home & Kitchen', count: '940+', description: 'Practical picks for modern homes' },
  { name: 'Beauty', count: '650+', description: 'Skincare and self-care favorites' },
];

export function getSampleProductById(id) {
  return sampleProducts.find((product) => product.id === id) || null;
}

export function getFeaturedSampleProducts(limit = 4) {
  return sampleProducts.slice(0, limit);
}

export function searchSampleProducts(query = '', filters = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  const minPrice = filters.min_price !== '' && filters.min_price !== undefined ? Number(filters.min_price) : null;
  const maxPrice = filters.max_price !== '' && filters.max_price !== undefined ? Number(filters.max_price) : null;

  return sampleProducts
    .filter((product) => {
      const matchesQuery = !normalizedQuery || [product.title, product.description, product.category, product.seller]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);

      const matchesMin = minPrice === null || Number.isNaN(minPrice) || product.price >= minPrice;
      const matchesMax = maxPrice === null || Number.isNaN(maxPrice) || product.price <= maxPrice;

      return matchesQuery && matchesMin && matchesMax;
    })
    .sort((a, b) => {
      if (filters.sort === 'price_asc') return a.price - b.price;
      if (filters.sort === 'price_desc') return b.price - a.price;
      return b.reviews - a.reviews;
    });
}