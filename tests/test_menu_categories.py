"""The simplified sales site must never expose equipment catalog routes."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class SimplifiedNavigationTests(unittest.TestCase):
    def test_only_home_and_contact_are_in_main_navigation(self):
        nav = (ROOT / 'src/components/Nav.tsx').read_text()
        self.assertIn("{ label: 'Home', href: '/' }", nav)
        self.assertIn("{ label: 'Contact Us', href: '/contact/' }", nav)
        self.assertNotIn('smart-coolers', nav)
        self.assertNotIn('modelLinks', nav)
        self.assertNotIn('nav-submenu', nav)
        self.assertNotIn('services', nav.lower())
        self.assertIn('mobile-toggle', nav)

    def test_unused_catalog_and_services_pages_are_deleted(self):
        public_pages = sorted(str(p.relative_to(ROOT / 'src/pages')) for p in (ROOT / 'src/pages').rglob('*.astro'))
        self.assertEqual(public_pages, ['contact.astro', 'index.astro'])
        self.assertFalse((ROOT / 'src/components/ModelCard.astro').exists())
        self.assertFalse((ROOT / 'src/pages/smart-coolers').exists())
        self.assertFalse((ROOT / 'src/pages/services.astro').exists())

if __name__ == '__main__': unittest.main()
