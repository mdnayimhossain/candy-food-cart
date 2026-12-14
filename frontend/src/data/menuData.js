const CATEGORIES = [
  'Bowls',
  'Platters',
  'Wraps',
  'Boxes',
  'Candy & Desserts',
  'Burgers',
  'Pasta',
  'Tacos',
  'Salads',
  'Drinks'
];

const CATEGORY_IMAGES = {
  'Bowls': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
  'Platters': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
  'Wraps': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
  'Boxes': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
  'Candy & Desserts': 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80',
  'Burgers': 'https://images.unsplash.com/photo-1568901346375-23c9452c58cd?auto=format&fit=crop&w=600&q=80',
  'Pasta': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80',
  'Tacos': 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
  'Salads': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
  'Drinks': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=600&q=80'
};

const ADJECTIVES = [
  'Signature', 'Caramelized', 'Velvet', 'Artisan', 'Spicy', 'Honey-Glazed',
  'Crispy', 'Smoky', 'Golden', 'Royal', 'Truffle', 'Maple', 'Citrus',
  'Roasted', 'Sweet & Savory', 'Midnight', 'Classic', 'Loaded', 'Sizzling', 'Fresh'
];

const BASES = [
  'Chicken', 'Beef', 'Salmon', 'Paneer', 'Tofu', 'Shrimp', 'Lamb', 'Veggie',
  'Chocolate', 'Strawberry', 'Vanilla', 'Matcha', 'Mango', 'Berry', 'Caramel',
  'Avocado', 'BBQ', 'Teriyaki', 'Garlic', 'Herb', 'Cheese', 'Noodle', 'Rice', 'Brioche', 'Waffle'
];

export const DEFAULT_MENU = Array.from({ length: 1020 }, (_, idx) => {
  const id = idx + 1;
  const category = CATEGORIES[idx % CATEGORIES.length];
  const adj = ADJECTIVES[idx % ADJECTIVES.length];
  const base = BASES[Math.floor(idx / ADJECTIVES.length) % BASES.length];
  const price = Number((7.99 + ((idx * 17) % 1800) / 100).toFixed(2));
  return {
    id,
    name: `${adj} ${base} ${category.replace(' & Desserts', '').replace(/s$/, '')} #${id}`,
    category,
    price,
    rating: Number((4.5 + ((idx % 5) * 0.1)).toFixed(1)),
    image: CATEGORY_IMAGES[category],
    description: `Freshly crafted ${adj.toLowerCase()} ${base.toLowerCase()} prepared to order by Candy Food Cart.`
  };
});
