"""Validate the homepage brand palette, layout contract, and benefit-led copy without node dependencies."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]

def load(path: str) -> str:
    return (ROOT / path).read_text(encoding='utf8')

class BrandRefreshTests(unittest.TestCase):
    def test_vertical_conveniences_directly_under_hero_description(self):
        page = load('src/pages/index.astro')
        self.assertRegex(page, re.compile(r'<p class="hero-lead">.*?</p>\s*<ul class="hero-benefits"', re.S))
        list_body = page.split('<ul class="hero-benefits"', 1)[1].split('</ul>', 1)[0]
        self.assertEqual(list_body.count('<li>'), 4)
        self.assertNotIn('benefit-rail', page)
        css = load('src/styles/home.css')
        self.assertIn('.hero-benefits{list-style:none;display:grid;', css)
        self.assertNotIn('.hero-promise', css)

    def test_level_hero_image_and_no_decorative_stage_labels(self):
        css = load('src/styles/home.css')
        page = load('src/pages/index.astro')
        self.assertRegex(css, r'\.hero-photo-card\{[^}]*transform:none')
        self.assertNotIn('hero-stage-label', page)
        self.assertNotIn('product-hero-tag', page)
        self.assertNotIn('intro-line', page)
        self.assertNotIn('FEATURED MODEL', page)
        self.assertNotIn('/images/smart-cooler-office.webp', page)
        self.assertIn('/images/smart-cooler-gym.webp', page)

    def test_navy_white_brand_and_copy(self):
        css = load('src/styles/home.css')
        self.assertIn('.home-hero{background:var(--ps-white);color:var(--ps-ink)}', css)
        self.assertIn('.home-primary{background:var(--ps-navy);color:var(--ps-white)', css)
        global_css = load('src/styles/global.css')
        self.assertIn('--ps-navy: #112c4b;', global_css)
        self.assertIn('--ps-white: #ffffff;', global_css)
        self.assertIn('--ps-ink: #171e22;', global_css)
        self.assertIn('.site-nav{background:var(--ps-navy);color:var(--ps-white)', global_css)
        self.assertNotIn('smart-coolers', load('src/components/Nav.tsx'))
        self.assertIn('.final-invite .button-primary{background:var(--ps-white)', css)
        self.assertNotIn('--ps-charcoal', global_css)
        self.assertIn('theme-color" content="#112c4b"', load('src/layouts/Base.astro'))
        page = load('src/pages/index.astro')
        for phrase in ('Smart vending', 'hassle free.', 'Three steps to'):
            self.assertIn(phrase, page)
        self.assertNotIn('class="final-invite', page)
        for old in ('More living.', 'EVERYDAY, ELEVATED.', 'EFFORTLESS BY DESIGN', 'A polished look'):
            self.assertNotIn(old, page)

if __name__ == '__main__':
    unittest.main()
