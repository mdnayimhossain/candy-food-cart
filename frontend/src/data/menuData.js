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
    description: `Freshly crafted ${adj.toLowerCase()} ${base.toLowerCase()} prepared to order by Candy Food Cart.`
  };
});
