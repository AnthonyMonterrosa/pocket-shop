"""Navigation exposes Home, Catalog, and Contact Us — never equipment sales routes."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class SimplifiedNavigationTests(unittest.TestCase):
    def test_home_catalog_and_contact_are_in_main_navigation_in_order(self):
        nav = (ROOT / 'src/components/Nav.tsx').read_text(encoding='utf-8')
        home = "{ label: 'Home', href: '/' }"
        catalog = "{ label: 'Catalogue', href: '/catalog/' }"
        contact = "{ label: 'Contact Us', href: '/contact/' }"
        for entry in (home, catalog, contact):
            self.assertIn(entry, nav)
        self.assertLess(nav.index(home), nav.index(catalog))
        self.assertLess(nav.index(catalog), nav.index(contact))
        self.assertNotIn('smart-coolers', nav)
        self.assertNotIn('modelLinks', nav)
        self.assertNotIn('nav-submenu', nav)
        self.assertNotIn('services', nav.lower())
        self.assertIn('mobile-toggle', nav)

    def test_public_pages_include_catalog_and_exclude_equipment_routes(self):
        public_pages = sorted(str(p.relative_to(ROOT / 'src/pages')) for p in (ROOT / 'src/pages').rglob('*.astro'))
        self.assertEqual(public_pages, ['catalog.astro', 'contact.astro', 'index.astro'])
        self.assertFalse((ROOT / 'src/components/ModelCard.astro').exists())
        self.assertFalse((ROOT / 'src/pages/smart-coolers').exists())
        self.assertFalse((ROOT / 'src/pages/services.astro').exists())

if __name__ == '__main__':
    unittest.main()
