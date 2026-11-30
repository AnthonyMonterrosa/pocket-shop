"""Dependency-free cross-layer contract tests for this contact/marketing update."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
def source(path): return (ROOT / path).read_text()

class ContactPreferencesTests(unittest.TestCase):
    def test_dynamic_required_fields_and_no_upload_control(self):
        form = source('src/components/ContactForm.tsx')
        self.assertIn("'email' | 'call' | 'text'", form)
        self.assertIn('value="call">Call</option>', form)
        self.assertIn('value="text">Text</option>', form)
        self.assertIn("required={method === 'email'}", form)
        self.assertIn("required={method !== 'email'}", form)
        self.assertIn('name="phone"', form)
        self.assertIn('name="email"', form)
        self.assertIn('>Message <span', form)
        self.assertNotIn('name="attachment"', form)
        self.assertNotIn('field-hint', form)

    def test_preference_is_supported_across_validation_persistence_and_migrations(self):
        validation = source('server/PocketShop.Api/Contact/ContactValidation.cs')
        self.assertIn('"call" or "text"', validation)
        self.assertIn('input.Email.Length > 0', validation)
        self.assertIn('input.Phone.Length > 0', validation)
        self.assertIn('AlternateValue =', source('server/PocketShop.Api/Program.cs'))
        entity = source('server/PocketShop.Api/Data/ContactEntities.cs')
        self.assertIn('string? AlternateValue', entity)
        schema = source('server/PocketShop.Api/Data/ContactsDbContext.cs')
        self.assertIn("kind IN ('email', 'phone', 'call', 'text')", schema)
        self.assertIn('HasColumnName("alternate_value")', schema)
        migration = source('server/PocketShop.Api/Migrations/202611090001_ContactPreferenceChannels.cs')
        self.assertIn('AddColumn<string>', migration)
        self.assertIn('DropCheckConstraint', migration)
        self.assertIn('AddCheckConstraint', migration)

    def test_contact_page_uses_one_heading_and_service_focused_description(self):
        page = source('src/pages/contact.astro')
        form = source('src/components/ContactForm.tsx')
        css = source('src/styles/global.css')
        self.assertIn('contact-page-form-wrap', page)
        self.assertNotIn('contact-heading', page)
        self.assertNotIn('inner-hero', page)
        self.assertNotIn('contact-direct', page)
        self.assertIn('<h1>Send an inquiry</h1>', form)
        self.assertEqual(form.count('Send an inquiry'), 1)
        self.assertIn('arrange placement of a fully managed smart vending machine', form)
        self.assertNotIn('<h2>Contact Pocket Shop.', form)
        self.assertNotIn('SEND AN INQUIRY', form)
        self.assertIn('.contact-form .form-intro h1', css)
        for name in ('name', 'email', 'phone', 'message'):
            self.assertIn(f'name="{name}"', form)

    def test_brand_communications_and_contact_details(self):
        home = source('src/pages/index.astro')
        self.assertIn('We manage the regular selection.', home)
        self.assertIn('requested items when available.', home)
        self.assertNotIn('electrical access', home)
        self.assertNotIn('href="/services/"', home)
        base = source('src/layouts/Base.astro')
        self.assertNotIn('Better breaks', base)
        self.assertNotIn('mailingAddress', base)
        self.assertIn('stocking and service.', base)
        config = source('src/config/site.ts')
        self.assertIn('contact@pocket-shop.info', config)
        self.assertIn('(971) 374-6708', config)
        self.assertFalse((ROOT / 'src/pages/smart-coolers').exists())
        self.assertNotIn('modelInterest',source('src/components/ContactForm.tsx'))

if __name__ == '__main__': unittest.main()
