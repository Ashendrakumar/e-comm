"""Replace leftover hard-coded 'TechZone' branding in seeded content with the configured store name."""
import re

from django.db import migrations

LEGACY_NAME = 'techzone'
FIELDS = [
    ('core', 'Testimonial', ['content']),
    ('core', 'SocialLink', ['url']),
    ('pages', 'FlatPage', ['content', 'meta_title', 'meta_description']),
    ('pages', 'ServingArea', ['description', 'meta_title', 'meta_description']),
    ('pages', 'Service', ['meta_title', 'meta_description']),
    ('products', 'Category', ['meta_title', 'meta_description']),
    ('products', 'Product', ['meta_title', 'meta_description', 'short_description', 'description']),
    ('products', 'Review', ['title', 'content']),
    ('blog', 'BlogCategory', ['meta_title', 'meta_description']),
    ('blog', 'BlogPost', ['author_name', 'excerpt', 'content', 'meta_title', 'meta_description']),
]


def replace_branding(apps, schema_editor):
    from core.branding import DEFAULT_SITE_NAME
    site_settings = apps.get_model('core', 'SiteSettings').objects.filter(pk=1).first()
    name = ((site_settings.site_name if site_settings else '') or '').strip() or DEFAULT_SITE_NAME
    handle = re.sub(r'[^a-z0-9]', '', name.lower()) or 'store'
    for app_label, model_name, fields in FIELDS:
        model = apps.get_model(app_label, model_name)
        for field in fields:
            for obj in model.objects.filter(**{f'{field}__icontains': LEGACY_NAME}):
                value = getattr(obj, field)
                if field == 'url':
                    updated = re.sub(r'(/|@)techzone\b', rf'\g<1>{handle}', value, flags=re.IGNORECASE)
                else:
                    updated = re.sub(LEGACY_NAME, lambda _: name, value, flags=re.IGNORECASE)
                if updated != value:
                    setattr(obj, field, updated)
                    obj.save(update_fields=[field])


class Migration(migrations.Migration):
    dependencies = [
        ('core', '0003_alter_sitesettings_site_name'),
        ('pages', '0005_brand_color_default'),
        ('products', '0006_brand_color_default'),
        ('blog', '0002_brand_color_default'),
    ]

    operations = [
        migrations.RunPython(replace_branding, migrations.RunPython.noop),
    ]
