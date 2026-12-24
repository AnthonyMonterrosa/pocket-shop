export type CatalogGroup = 'Beverages' | 'Snacks & Treats';

export type CatalogItem = {
  id: string;
  group: CatalogGroup;
  itemType: string;
  brand: string;
  flavor: string;
  size: string;
};

export const catalogItems: readonly CatalogItem[] = [
  // Beverages (21)
  { id: 'aquafina-water', group: 'Beverages', itemType: 'Water', brand: 'Aquafina', flavor: 'Purified Water', size: '16.9 fl oz' },
  { id: 'red-bull-regular', group: 'Beverages', itemType: 'Energy Drink', brand: 'Red Bull', flavor: 'Regular', size: '8.4 fl oz' },
  { id: 'red-bull-sugarfree', group: 'Beverages', itemType: 'Energy Drink', brand: 'Red Bull', flavor: 'Sugarfree', size: '8.4 fl oz' },
  { id: 'monster-original', group: 'Beverages', itemType: 'Energy Drink', brand: 'Monster', flavor: 'Original (Green)', size: '16 fl oz' },
  { id: 'monster-zero-ultra', group: 'Beverages', itemType: 'Energy Drink', brand: 'Monster', flavor: 'Zero Ultra (White)', size: '16 fl oz' },
  { id: 'celsius-sparkling-orange', group: 'Beverages', itemType: 'Energy Drink', brand: 'Celsius', flavor: 'Sparkling Orange', size: '12 fl oz' },
  { id: 'celsius-peach-vibe', group: 'Beverages', itemType: 'Energy Drink', brand: 'Celsius', flavor: 'Peach Vibe', size: '12 fl oz' },
  { id: 'alani-cherry-slush', group: 'Beverages', itemType: 'Energy Drink', brand: 'Alani Nu', flavor: 'Cherry Slush', size: '12 fl oz' },
  { id: 'alani-pink-slush', group: 'Beverages', itemType: 'Energy Drink', brand: 'Alani Nu', flavor: 'Pink Slush', size: '12 fl oz' },
  { id: 'coca-cola-original', group: 'Beverages', itemType: 'Soda', brand: 'Coca-Cola', flavor: 'Original', size: '12 / 16.9 fl oz' },
  { id: 'coke-zero-sugar', group: 'Beverages', itemType: 'Soda', brand: 'Coca-Cola', flavor: 'Zero Sugar', size: '12 / 16.9 fl oz' },
  { id: 'sprite-lemon-lime', group: 'Beverages', itemType: 'Soda', brand: 'Sprite', flavor: 'Lemon-Lime', size: '12 / 16.9 fl oz' },
  { id: 'dr-pepper-original', group: 'Beverages', itemType: 'Soda', brand: 'Dr Pepper', flavor: 'Original', size: '12 / 16.9 fl oz' },
  { id: 'gatorade-cool-blue', group: 'Beverages', itemType: 'Sports Drink', brand: 'Gatorade', flavor: 'Cool Blue', size: '20 fl oz' },
  { id: 'gatorade-fruit-punch', group: 'Beverages', itemType: 'Sports Drink', brand: 'Gatorade', flavor: 'Fruit Punch', size: '20 fl oz' },
  { id: 'gatorade-glacier-freeze', group: 'Beverages', itemType: 'Sports Drink', brand: 'Gatorade', flavor: 'Glacier Freeze', size: '20 fl oz' },
  { id: 'gatorade-zero-glacier-freeze', group: 'Beverages', itemType: 'Sports Drink', brand: 'Gatorade', flavor: 'Zero Glacier Freeze', size: '20 fl oz' },
  { id: 'pure-leaf-sweetened', group: 'Beverages', itemType: 'Iced Tea', brand: 'Pure Leaf', flavor: 'Sweetened', size: '16.9 fl oz' },
  { id: 'barissimo-latte-mocha', group: 'Beverages', itemType: 'Iced Coffee', brand: 'Barissimo', flavor: 'Iced Latte — Mocha', size: '13.7 fl oz' },
  { id: 'barissimo-latte-caramel', group: 'Beverages', itemType: 'Iced Coffee', brand: 'Barissimo', flavor: 'Iced Latte — Caramel', size: '13.7 fl oz' },
  { id: 'fairlife-chocolate', group: 'Beverages', itemType: 'Protein Shake', brand: 'Fairlife', flavor: 'Nutrition Plan — Chocolate', size: '11.5 fl oz' },

  // Snacks & Treats (18)
  { id: 'doritos-cool-ranch', group: 'Snacks & Treats', itemType: 'Chips', brand: 'Doritos', flavor: 'Cool Ranch', size: '1.75 oz' },
  { id: 'doritos-nacho-cheese', group: 'Snacks & Treats', itemType: 'Chips', brand: 'Doritos', flavor: 'Nacho Cheese', size: '1.75 oz' },
  { id: 'lays-classic', group: 'Snacks & Treats', itemType: 'Chips', brand: "Lay's", flavor: 'Classic', size: '1.5 oz' },
  { id: 'cheetos-crunchy', group: 'Snacks & Treats', itemType: 'Chips', brand: 'Cheetos', flavor: 'Crunchy', size: '2.0 oz' },
  { id: 'takis-fuego', group: 'Snacks & Treats', itemType: 'Spicy Chips', brand: 'Takis', flavor: 'Fuego', size: '1.0 / 2.0 oz' },
  { id: 'cheez-it-original', group: 'Snacks & Treats', itemType: 'Crackers', brand: 'Cheez-It', flavor: 'Original', size: '1.5 / 2.0 oz' },
  { id: 'barebells-cookies-caramel', group: 'Snacks & Treats', itemType: 'Protein Bar', brand: 'Barebells', flavor: 'Cookies & Caramel', size: '1.94 oz' },
  { id: 'barebells-creamy-crisp', group: 'Snacks & Treats', itemType: 'Protein Bar', brand: 'Barebells', flavor: 'Creamy Crisp', size: '1.94 oz' },
  { id: 'beef-stick-mild', group: 'Snacks & Treats', itemType: 'Meat Stick', brand: "Jack Link's", flavor: 'Mild Beef Stick', size: '1.0 oz' },
  { id: 'beef-stick-spicy', group: 'Snacks & Treats', itemType: 'Meat Stick', brand: "Jack Link's", flavor: 'Spicy Beef Stick', size: '1.0 oz' },
  { id: 'planters-peanuts', group: 'Snacks & Treats', itemType: 'Nuts', brand: 'Planters', flavor: 'Salted Peanuts', size: '1.75 oz' },
  { id: 'planters-almonds', group: 'Snacks & Treats', itemType: 'Nuts', brand: 'Planters', flavor: 'Smoked & Salted Almonds', size: '1.5 oz' },
  { id: 'extra-peppermint-gum', group: 'Snacks & Treats', itemType: 'Gum & Mints', brand: 'Extra', flavor: 'Peppermint Gum', size: '15-stick pack' },
  { id: 'ice-breakers-peppermint', group: 'Snacks & Treats', itemType: 'Gum & Mints', brand: 'Ice Breakers', flavor: 'Peppermint Mints', size: '1.5 oz' },
  { id: 'reeses-cups', group: 'Snacks & Treats', itemType: 'Sweets', brand: "Reese's", flavor: 'Peanut Butter Cups', size: '1.5 oz' },
  { id: 'snickers-bar', group: 'Snacks & Treats', itemType: 'Sweets', brand: 'Snickers', flavor: 'Peanut & Caramel Bar', size: '1.86 oz' },
  { id: 'nerds-gummy-clusters', group: 'Snacks & Treats', itemType: 'Sweets', brand: 'Nerds', flavor: 'Gummy Clusters (Rainbow)', size: '3.0 oz' },
  { id: 'sour-patch-kids', group: 'Snacks & Treats', itemType: 'Sweets', brand: 'Sour Patch Kids', flavor: 'Original', size: '2.0 oz' },
] as const;
