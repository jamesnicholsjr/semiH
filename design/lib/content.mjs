// Shared concept content. Editorial copy only — no nutrition figures appear until verified.
export const restaurants = [
  { slug: 'chick-fil-a', name: 'Chick-fil-A', short: 'Chick-fil-A', art: ['sandwich', { variant: 'grilled' }], cravings: ['Waffle fries', 'Fried chicken sandwich', 'Nuggets', 'The sauce', 'Breakfast biscuit'] },
  { slug: 'starbucks', name: 'Starbucks', short: 'Starbucks', art: ['icedCoffee'], cravings: ['Caramel macchiato', 'Vanilla latte', 'Chai', 'Frappuccino', 'Sweet cold brew'] },
  { slug: 'costco', name: 'Costco Food Court', short: 'Costco', art: ['hotDog'], cravings: ['Pizza', 'Hot dog', 'Chicken bake', 'Ice cream', 'Pizza and dessert'] },
  { slug: 'whole-foods', name: 'Whole Foods Hot Bar', short: 'Whole Foods', art: ['bowl', { contents: 'hotbar', vessel: 'terracotta' }], cravings: ['Mac and cheese', 'Fried chicken', 'Mashed potatoes', 'Pasta', 'Pizza'] },
  { slug: 'chipotle', name: 'Chipotle', short: 'Chipotle', art: ['bowl', { contents: 'chipotle' }], cravings: ['Queso', 'Chips', 'Burrito', 'Guacamole', 'Classic bowl'] },
  { slug: 'shake-shack', name: 'Shake Shack', short: 'Shake Shack', art: ['burger'], cravings: ['ShackBurger', 'Fries', 'Milkshake', 'Fried chicken', 'Double burger'] },
];

export const featured = {
  fries: {
    place: 'Chick-fil-A', headline: 'Keep the fries.',
    order: ['Grilled Chicken Sandwich', 'Small Waffle Potato Fries', 'Water'],
    keep: 'Your waffle fries.',
    tweak: 'Grilled chicken instead of breaded.',
    why: 'The side you came for stays. The sandwich skips the breading and the fryer, and still brings plenty of protein.',
  },
  queso: {
    place: 'Chipotle', headline: 'Keep the queso.',
    order: ['Burrito bowl', 'Chicken, black beans, fajita veggies', 'Half rice, fresh tomato salsa, lettuce', 'Queso on top'],
    keep: 'The queso, right on top.',
    tweak: 'Bowl instead of tortilla. Add fajita veggies.',
    why: 'Beans and vegetables add fiber that keeps you full; skipping the tortilla makes room for the queso.',
  },
  macchiato: {
    place: 'Starbucks', headline: 'Same macchiato. Fewer pumps.',
    order: ['Grande Iced Caramel Macchiato', '2 pumps vanilla', 'Light caramel drizzle'],
    keep: 'Espresso, milk and caramel.',
    tweak: 'Ask for 2 pumps of vanilla.',
    why: 'Less added sugar, and the espresso finally gets a word in.',
  },
  shack: {
    place: 'Shake Shack', headline: 'Keep the shake.',
    order: ['Single ShackBurger', 'Vanilla shake, small', 'Skip the fries this time'],
    keep: 'The shake. Obviously.',
    tweak: 'Single patty, and let the shake be the side.',
    why: 'One indulgence per tray is plenty. You will not miss the second patty.',
  },
};

export const saved = [
  { place: 'Chick-fil-A', name: 'Keep the fries', line: 'Grilled Chicken Sandwich · Small Waffle Fries · Water', when: 'Saved Tuesday' },
  { place: 'Starbucks', name: 'Fewer pumps', line: 'Grande Iced Caramel Macchiato · 2 pumps vanilla', when: 'Saved last week' },
];
