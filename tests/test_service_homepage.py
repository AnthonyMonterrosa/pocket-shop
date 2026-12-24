"""Dependency-free checks for the benefit-led, amenity-focused smart cooler homepage."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
def read(file): return (ROOT / file).read_text(encoding='utf8')

class ServiceHomepageTests(unittest.TestCase):
    def test_hero_emphasizes_modern_smart_coolers_with_customer_mockup(self):
        page = read('src/pages/index.astro')
        for phrase in (
            'Smart vending',
            'hassle free.',
            'Modern glass-front coolers that have a clean, upscale look',
            'Fast tap-and-grab shopping removes the frustration of old style vending',
            '/images/smart-cooler-gym.webp',
            'MODERN SMART COOLER <strong>GRAB-AND-GO VENDING</strong>',
        ):
            self.assertIn(phrase, page)
        for unwanted in (
            'POCKET SHOP / 01',
            'SMART COOLER VENDING',
            'FEATURED MODEL',
            'Payment authorization is required',
            'ULTRA 1200',
            'Mini 360',
            'Pro 542',
            'Max 620',
            'Freezer 550',
            'contemporary spaces',
            'smart-cooler-office.webp',
            'hero-photo-pair',
            'Tap, open, and take what you need',
            'Chilled &amp; Frozen',
        ):
            self.assertNotIn(unwanted, page)
        self.assertIn('>Pocket <span>Shop</span>', read('src/components/Nav.tsx'))

    def test_no_section_eyebrows_or_model_catalog(self):
        page = read('src/pages/index.astro')
        for unwanted in (
            '<EquipmentCarousel',
            'catalog-showcase',
            'EQUIPMENT WE OPERATE',
            'View all models',
            'href="/smart-coolers/',
            'WHY SMART COOLERS',
            'class="design-story"',
            'HOW IT WORKS',
            'AMENITY AND SERVICE',
            'CONTACT POCKET SHOP',
            'class="eyebrow',
        ):
            self.assertNotIn(unwanted, page)

    def test_streamlined_amenity_section_without_checklist_or_duplicate_cta(self):
        page = read('src/pages/index.astro')
        self.assertNotIn('How it works <span', page)
        self.assertNotIn('class="home-scroll-cue"', page)
        self.assertNotIn('See what we handle', page)
        self.assertNotIn('class="service-checklist"', page)
        self.assertNotIn('Ask about placement', page)
        self.assertIn('An on-site amenity,', page)
        self.assertIn('there is no inventory to manage on your end.', page)
        self.assertLess(page.index('class="experience-section'), page.index('class="service-story"'))
        self.assertNotIn('class="final-invite', page)

    def test_bundled_customer_smart_cooler_mockup_exists(self):
        asset = ROOT / 'public/images/smart-cooler-gym.webp'
        self.assertTrue(asset.is_file(), 'Missing smart-cooler-gym.webp')
        self.assertEqual(asset.read_bytes()[:4], b'RIFF')
        self.assertFalse((ROOT / 'public/images/smart-cooler-office.webp').exists())

    def test_customer_facing_product_hits_grid(self):
        page = read('src/pages/index.astro')
        self.assertIn('class="product-hits-grid"', page)
        self.assertEqual(page.count('class="product-hit-card"'), 12)
        self.assertNotIn('sample', page.lower())
        expected_items = (
            ('red-bull', 'Red Bull'),
            ('monster-zero-ultra', 'Monster Zero Ultra'),
            ('coca-cola', 'Coca-Cola'),
            ('dr-pepper', 'Dr Pepper'),
            ('gatorade', 'Gatorade'),
            ('aquafina', 'Aquafina Water'),
            ('starbucks-mocha', 'Starbucks Mocha'),
            ('doritos', 'Doritos'),
            ('beef-sticks', "Jack Link's Beef Stick"),
            ('planters-peanuts', 'Planters Peanuts'),
            ('reeses', "Reese's"),
            ('barebells', 'Barebells Protein Bar'),
        )
        for slug, label in expected_items:
            with self.subTest(slug=slug):
                self.assertIn(f'/images/products/{slug}.webp', page)
                self.assertIn(f'>{label}</span>', page)
                asset = ROOT / f'public/images/products/{slug}.webp'
                self.assertTrue(asset.is_file(), f'Missing {slug}.webp')
                self.assertEqual(asset.read_bytes()[:4], b'RIFF')
        self.assertIn('href="/catalog/">View full catalogue', page)
        for internal in ('facings', 'Aldi', 'Private-Label', 'distributor', 'Lean Core', '16.9 oz', '8.4 oz'):
            self.assertNotIn(internal, page)

    def test_full_product_catalog_page_has_39_skus_and_four_columns(self):
        catalog_page = read('src/pages/catalog.astro')
        catalog_ui = read('src/components/ProductCatalog.tsx')
        catalog_css = read('src/styles/catalog.css')
        catalog_data = read('src/data/catalog.ts')
        self.assertIn('Product <em>catalogue.</em>', catalog_page)
        self.assertNotIn('class="eyebrow', catalog_page)
        self.assertNotIn('class="final-invite', catalog_page)
        self.assertNotIn('sample', catalog_page.lower())
        self.assertNotIn('sample', catalog_ui.lower())
        self.assertNotIn('data-label=', catalog_ui)
        self.assertNotIn('td::before', catalog_css)
        for heading in ('>Item Type<', '>Brand<', '>Flavor<', '>Size<'):
            self.assertIn(heading, catalog_ui)
        self.assertEqual(catalog_data.count("group: 'Beverages'"), 21)
        self.assertEqual(catalog_data.count("group: 'Snacks & Treats'"), 18)
        self.assertEqual(catalog_data.count('brand: "Jack Link\'s"'), 2)
        for internal in ('facings', 'Aldi', 'Private-Label', 'distributor', 'Lean Core', 'alt:'):
            self.assertNotIn(internal, catalog_data)

if __name__ == '__main__':
    unittest.main()
