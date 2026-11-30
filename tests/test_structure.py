"""Dependency-free repository sanity checks; not a replacement for Bun/.NET tests."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


class RepositoryStructureTests(unittest.TestCase):
    def test_seven_bundled_homepage_equipment_images(self):
        data = read("src/data/models.ts")
        slugs = re.findall(r"slug: '([a-z0-9-]+)'", data)
        self.assertEqual(len(slugs), 7)
        self.assertEqual(len(set(slugs)), 7)
        self.assertFalse((ROOT / "src/pages/smart-coolers").exists())
        for slug in slugs:
            with self.subTest(slug=slug):
                asset = ROOT / f"public/models/{slug}.webp"
                self.assertTrue(asset.is_file())
                self.assertEqual(asset.read_bytes()[:4], b"RIFF")

    def test_model_classes_do_not_invent_ambient(self):
        data = read("src/data/models.ts")
        self.assertEqual(data.count("category: 'freezer'"), 1)
        self.assertEqual(data.count("category: 'combo'"), 6)
        self.assertNotIn("category: 'ambient'", data)
        self.assertFalse((ROOT / 'src/pages/smart-coolers/ambient.astro').exists())

    def test_persistent_backend_and_statuses(self):
        compose = read("compose.yaml")
        self.assertIn("postgres:17-alpine", compose)
        self.assertIn("ConnectionStrings__Contacts", compose)
        self.assertIn("api_data:/data", compose)
        mapping = read("server/PocketShop.Api/Data/ContactsDbContext.cs")
        self.assertEqual(len(re.findall(r'e.ToTable\("contact_', mapping)), 6)
        self.assertIn("HasConversion<int>()", mapping)
        status = read("server/PocketShop.Api/Data/ContactEntities.cs")
        for code in ("ReceivedUninvestigated", "UnderInvestigation", "Completed", "Rejected", "Invalid", "Duplicate"):
            self.assertIn(code, status)
        api = read("server/PocketShop.Api/Program.cs")
        self.assertIn("PermitLimit = contactPermitLimit", api)
        self.assertIn("TimeSpan.FromMinutes(1)", api)
        self.assertIn("MigrateAsync()", api)
        self.assertNotIn("Database.EnsureCreated", api)

    def test_render_static_api_and_database_blueprint(self):
        deploy = read("render.yaml")
        self.assertIn("runtime: static", deploy)
        self.assertIn("runtime: docker", deploy)
        self.assertIn("preDeployCommand: dotnet PocketShop.Api.dll --migrate-only", deploy)
        self.assertIn('postgresMajorVersion: "17"', deploy)
        self.assertIn("fromDatabase:", deploy)
        self.assertEqual(deploy.count('name: pocket-shop-db'), 2)  # fromDatabase + databases
        self.assertIn('databaseName: pocketshop', deploy)
        self.assertNotIn('name: am-woodworks-db', deploy)
        self.assertIn('CREATE DATABASE amwoodworks;', read('DEPLOY_GITHUB_RENDER.md'))
        self.assertIn("PUBLIC_API_BASE_URL", deploy)
        client = read("src/components/ContactForm.tsx")
        self.assertIn("PUBLIC_API_BASE_URL", client)
        self.assertIn("${API_BASE_URL}/api/contact", client)
        backend = read("server/PocketShop.Api/Program.cs")
        self.assertIn('AddCors(', backend)
        self.assertIn('PostgresConnection.Resolve(', backend)
        self.assertIn('migrateOnly', backend)
        self.assertIn('ContactAttachment', backend)
        self.assertTrue((ROOT / "server/PocketShop.Api/Migrations/202611060001_PersistContactAttachments.cs").exists())
        self.assertTrue((ROOT / "server/PocketShop.Api/Migrations/202611090001_ContactPreferenceChannels.cs").exists())

    def test_product_photography_source_map_and_fallbacks(self):
        import json
        sources = json.loads(read("src/data/productPhotoSources.json"))
        index = json.loads(read("src/data/productPhotoIndex.json"))
        self.assertEqual(set(sources), set(index))
        self.assertEqual(len(sources), 7)
        for slug, photo in sources.items():
            with self.subTest(slug=slug):
                self.assertTrue(photo["url"].startswith("https://"))
                if slug in ('max-620', 'max-620s'):
                    self.assertEqual(index[slug]["url"], f"/models/{slug}.webp")
                    self.assertTrue(index[slug]["preserveLocal"])
                else:
                    self.assertEqual(photo["url"], index[slug]["url"])
                self.assertTrue((ROOT / f"public/models/{slug}.webp").exists())
        self.assertIn("dataset.fallback", read("src/layouts/Base.astro"))
        self.assertTrue((ROOT / "scripts/download-product-photos.mjs").exists())

    def test_homepage_marketing_without_catalog_routes(self):
        homepage = read("src/pages/index.astro")
        for section in ("home-hero", "experience", "design-story", "service-story", "final-invite"):
            self.assertIn(section, homepage)
        self.assertNotIn('catalog-showcase', homepage)
        self.assertIn("data-fallback={hero.fallbackImage}", homepage)
        nav = read("src/components/Nav.tsx")
        self.assertIn("label: 'Home', href: '/'", nav)
        self.assertIn("label: 'Contact Us', href: '/contact/'", nav)
        self.assertNotIn('/smart-coolers/', nav)
        self.assertFalse((ROOT / 'src/pages/services.astro').exists())
        self.assertEqual(len(list((ROOT / 'src/pages').rglob('*.astro'))), 2)
        self.assertIn("@media(max-width:650px)", read("src/styles/home.css"))

    def test_feedback_is_response_gated_and_accessible(self):
        form = read("src/components/ContactForm.tsx")
        self.assertIn("if (!response.ok)", form)
        self.assertIn("setState('sent')", form)
        self.assertIn("ERROR_VISIBLE_MS = 10_000", form)
        self.assertIn('role="alert"', form)
        self.assertIn('aria-live="polite"', form)
        self.assertIn("<RefreshCw", form)
        self.assertIn("aria-expanded", read("src/components/Nav.tsx"))
        self.assertIn('href="#main"', read("src/layouts/Base.astro"))


if __name__ == "__main__":
    unittest.main()
