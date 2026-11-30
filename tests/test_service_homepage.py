"""Dependency-free checks for the stripped-down, service-led homepage."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
def read(file): return (ROOT / file).read_text(encoding='utf8')

class ServiceHomepageTests(unittest.TestCase):
    def test_hero_emphasizes_managed_service(self):
        page = read('src/pages/index.astro')
        for phrase in ('Smart vending', 'hassle free.', 'manages the equipment, products, and restocking',
                       'employees, customers, and visitors', 'DOUBLE-DOOR SMART COOLER <strong>ULTRA 1200</strong>'):
            self.assertIn(phrase, page)
        for unwanted in ('POCKET SHOP / 01','SMART COOLER VENDING','FEATURED MODEL','Payment authorization is required'):
            self.assertNotIn(unwanted,page)
        self.assertIn('>Pocket <span>Shop</span>', read('src/components/Nav.tsx'))

    def test_one_homepage_carousel_and_no_equipment_catalog(self):
        page = read('src/pages/index.astro')
        self.assertEqual(page.count('<EquipmentCarousel '), 1)
        self.assertIn('variant="feature"', page)
        self.assertIn('Managed vending equipment examples', page)
        self.assertNotIn('variant="lineup"', page)
        self.assertNotIn('catalog-showcase', page)
        self.assertNotIn('EQUIPMENT WE OPERATE', page)
        self.assertNotIn('View all models', page)
        self.assertNotIn('href="/smart-coolers/', page)
        carousel = read('src/components/EquipmentCarousel.tsx')
        for expected in ('ChevronLeft', 'ChevronRight', 'onScroll={updatePosition}',
                         'scrollTo(', 'role="region"', 'aria-roledescription="carousel"',
                         'data-fallback={model.fallbackImage}', 'onKeyDown'):
            self.assertIn(expected, carousel)
        self.assertIn('scroll-snap-type:x mandatory', read('src/styles/home.css'))

    def test_no_redundant_buttons_and_exact_product_copy(self):
        page = read('src/pages/index.astro')
        self.assertNotIn('How it works <span',page)
        self.assertNotIn('class="home-scroll-cue"',page)
        self.assertNotIn('See what we handle',page)
        self.assertIn('You can request specific items, and there is no inventory to manage on your end.', page)
        self.assertNotIn('You can request specific items, but',page)
        self.assertLess(page.index('class="design-story"'),page.index('class="service-story"'))
        self.assertLess(page.index('class="service-story"'),page.index('class="final-invite '))

    def test_front_facing_photos_are_used_instead_of_remote_spec_sheets(self):
        import json
        index = json.loads(read('src/data/productPhotoIndex.json'))
        for slug in ('max-620','max-620s'):
            self.assertEqual(index[slug]['url'],f'/models/{slug}.webp')
            self.assertTrue(index[slug]['preserveLocal'])
            self.assertTrue((ROOT / f'public/models/{slug}.webp').exists())
        self.assertIn('if (index[slug]?.preserveLocal)',read('scripts/download-product-photos.mjs'))

if __name__ == '__main__': unittest.main()
