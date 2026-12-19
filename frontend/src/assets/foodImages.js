// Curated food-tech photography (Unsplash) paired with deterministic
// SVG data-URI fallbacks so no image ever renders broken.

export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Fresh Produce',
  'Bakery & Bread',
  'Grains & Dry Goods',
  'Fruits & Salads',
  'Dairy & Beverages',
  'Packaged Food',
  'Other'
];

export const PAGE_VISUALS = {
  landingHero:
    'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
  landingInset:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80',
  aboutLeft:
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
  aboutRight:
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
  registerHero:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  loginHero:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
  donorBanner:
    'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80',
  receiverBanner:
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1000&q=80'
};

export const LANDING_GALLERY = [
  {
    title: 'Fresh Farm Harvest',
    subtitle: 'Crisp seasonal vegetables rescued from surplus crates',
    category: 'Fresh Produce',
    span: 'span-7',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Warm Community Meals',
    subtitle: 'Nutritious prepared dishes packed safely for local shelters',
    category: 'Cooked Meals',
    span: 'span-5',
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Artisan Bakery Loaves',
    subtitle: 'End-of-day sourdough & pastries shared while fresh',
    category: 'Bakery & Bread',
    span: 'span-4',
    image:
      'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Orchard Fruit Baskets',
    subtitle: 'Vitamin-rich citrus, apples, and berries ready for pickup',
    category: 'Fruits & Salads',
    span: 'span-4',
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Wholesome Grain Packs',
    subtitle: 'Staple rice, pulses, and dry pantry supplies for families',
    category: 'Grains & Dry Goods',
    span: 'span-4',
    image:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80'
  }
];

const CATEGORY_IMAGE_MAP = {
  'cooked meals':
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
  'fresh produce':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  'bakery & bread':
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  'grains & dry goods':
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
  'fruits & salads':
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
  'dairy & beverages':
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
  'packaged food':
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
  other:
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80'
};

export function getFoodImage(category = 'Other', foodName = '') {
  const key = String(category).trim().toLowerCase();
  const nameLower = String(foodName).toLowerCase();

  if (CATEGORY_IMAGE_MAP[key]) {
    return CATEGORY_IMAGE_MAP[key];
  }
  if (nameLower.includes('bread') || nameLower.includes('cake') || nameLower.includes('bun')) {
    return CATEGORY_IMAGE_MAP['bakery & bread'];
  }
  if (nameLower.includes('fruit') || nameLower.includes('apple') || nameLower.includes('salad')) {
    return CATEGORY_IMAGE_MAP['fruits & salads'];
  }
  if (nameLower.includes('rice') || nameLower.includes('grain') || nameLower.includes('wheat')) {
    return CATEGORY_IMAGE_MAP['grains & dry goods'];
  }
  if (nameLower.includes('veg') || nameLower.includes('tomato') || nameLower.includes('produce')) {
    return CATEGORY_IMAGE_MAP['fresh produce'];
  }
  return CATEGORY_IMAGE_MAP['cooked meals'];
}

export function createFoodFallbackSvg(label = 'Fresh Food', category = 'Harvest') {
  const safeLabel = String(label).replace(/[<>&"']/g, '').slice(0, 26);
  const safeCategory = String(category).replace(/[<>&"']/g, '').slice(0, 22);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFE4CE" />
          <stop offset="100%" stop-color="#E4F3E8" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="url(#bg)" />
      <circle cx="670" cy="110" r="145" fill="#E84E3B" opacity="0.16" />
      <circle cx="140" cy="430" r="165" fill="#FFF4CC" opacity="0.65" />
      <circle cx="400" cy="210" r="88" fill="#FFFDF9" />
      <path d="M352 215 C352 255, 448 255, 448 215 Z" fill="#E84E3B" />
      <path d="M372 185 Q380 162 372 148" stroke="#1F5439" stroke-width="6" stroke-linecap="round" fill="none" />
      <path d="M402 182 Q410 156 402 140" stroke="#1F5439" stroke-width="6" stroke-linecap="round" fill="none" />
      <path d="M430 185 Q438 162 430 148" stroke="#1F5439" stroke-width="6" stroke-linecap="round" fill="none" />
      <text x="400" y="365" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#191C1A">${safeLabel}</text>
      <text x="400" y="405" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#5A5F5B">${safeCategory}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
