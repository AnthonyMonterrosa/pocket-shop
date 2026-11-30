import productPhotoIndex from './productPhotoIndex.json';
/** Data transcribed from the HAHA Vending comparison sheet provided by Pocket Shop.
 * Approximate beverage-unit counts assume the illustrated 500 ml bottle / 330 ml can mix.
 * They are not guaranteed capacities for other product shapes or stocking plans.
 */
export type Category = 'combo' | 'freezer';
export type CoolerModel = {
  slug: string;
  name: string;
  category: Category;
  volumeCubicFeet: number;
  approximateUnits: number;
  temperatureRangeFahrenheit: string;
  antiFogDoor: boolean;
  shelves: number;
  summary: string;
  highlights: string[];
  image: string;
  fallbackImage: string;
};

export const coolerModels: readonly CoolerModel[] = [
  {
    slug: 'mini-360', name: 'Mini 360', category: 'combo', volumeCubicFeet: 13.9,
    approximateUnits: 232, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: false, shelves: 6,
    summary: 'Compact single-door refrigerated smart cooler with six shelves.',
    highlights: ['Compact single-door design', 'Cashless tap-to-access experience', 'Flexible shelf layout'],
    image: productPhotoIndex['mini-360'].url,
    fallbackImage: '/models/mini-360.webp',
  },
  {
    slug: 'plus-440', name: 'Plus 440', category: 'combo', volumeCubicFeet: 15.8,
    approximateUnits: 324, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: true, shelves: 6,
    summary: 'Single-door refrigerated cooler with higher capacity and heated anti-fog glass.',
    highlights: ['Single-door display', 'Anti-fog heated glass', 'Cashless tap-to-access experience'],
    image: productPhotoIndex['plus-440'].url,
    fallbackImage: '/models/plus-440.webp',
  },
  {
    slug: 'pro-542', name: 'Pro 542', category: 'combo', volumeCubicFeet: 19.7,
    approximateUnits: 378, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: true, shelves: 6,
    summary: 'Single-door refrigerated cooler with increased capacity and six shelves.',
    highlights: ['Room for a varied selection', 'Anti-fog heated glass', 'Flexible product mix'],
    image: productPhotoIndex['pro-542'].url,
    fallbackImage: '/models/pro-542.webp',
  },
  {
    slug: 'freezer-550', name: 'Freezer 550', category: 'freezer', volumeCubicFeet: 20.0,
    approximateUnits: 384, temperatureRangeFahrenheit: '−8 to −1°F', antiFogDoor: true, shelves: 6,
    summary: 'Freezer model with six shelves and heated anti-fog glass.',
    highlights: ['Frozen-food capable', 'Clear, anti-fog display', 'Grab-and-go convenience'],
    image: productPhotoIndex['freezer-550'].url,
    fallbackImage: '/models/freezer-550.webp',
  },
  {
    slug: 'max-620', name: 'Max 620', category: 'combo', volumeCubicFeet: 20.9,
    approximateUnits: 420, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: true, shelves: 6,
    summary: 'High-capacity single-door refrigerated cooler with six shelves.',
    highlights: ['High-capacity presentation', 'Anti-fog heated glass', 'Cashless tap-to-access experience'],
    image: productPhotoIndex['max-620'].url,
    fallbackImage: '/models/max-620.webp',
  },
  {
    slug: 'max-620s', name: 'Max 620S', category: 'combo', volumeCubicFeet: 20.9,
    approximateUnits: 420, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: true, shelves: 6,
    summary: 'Max 620 variant with an overhead digital display.',
    highlights: ['Overhead digital display', 'Anti-fog heated glass', 'Flexible product mix'],
    image: productPhotoIndex['max-620s'].url,
    fallbackImage: '/models/max-620s.webp',
  },
  {
    slug: 'ultra-1200', name: 'Ultra 1200', category: 'combo', volumeCubicFeet: 39.9,
    approximateUnits: 756, temperatureRangeFahrenheit: '32–50°F', antiFogDoor: true, shelves: 12,
    summary: 'Double-door refrigerated cooler with 12 shelves, the largest in this lineup.',
    highlights: ['Double-door front', '12 display shelves', 'Anti-fog heated glass'],
    image: productPhotoIndex['ultra-1200'].url,
    fallbackImage: '/models/ultra-1200.webp',
  },
] as const;

export function modelsIn(category: Category): CoolerModel[] {
  return coolerModels.filter(model => model.category === category);
}

export function findModel(slug: string): CoolerModel | undefined {
  return coolerModels.find(model => model.slug === slug);
}
