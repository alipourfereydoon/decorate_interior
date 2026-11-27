# Decorate Interior

A lightweight Django storefront starter for browsing interior-decoration products. It provides a product listing with name search and category filtering, category-specific listings, and product detail pages. Product and category content is managed with Django models and can be exposed through Django admin.

> **Project status:** This is a starter application, not a complete commerce platform. It does not currently implement checkout, orders, payments, customer accounts, or a production deployment setup.

## Features

- Browse available products and open product detail pages.
- Filter the storefront by category and search product names.
- Maintain categories and products in the database.
- Persian (Farsi) language and Tehran time-zone defaults; RTL page layout.
- SQLite database configuration for local development.
- Django templates and a small project-owned stylesheet.

## Technology stack

- Python 3.10+ (recommended; use a Python version supported by the selected Django release)
- Django `>=5.0,<6.0`
- SQLite (default database)
- Django templates, HTML, and CSS

## Prerequisites

- Python and `pip` installed and available on your `PATH`.
- A terminal (PowerShell/Command Prompt on Windows, Terminal on macOS/Linux).
- Git, if cloning the repository.

## Quick start

Run commands from the project root—the directory containing `manage.py`.

### 1. Create and activate a virtual environment

```bash
python -m venv .venv
```

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks script activation, use Command Prompt instead:

```bat
.venv\Scripts\activate.bat
```

**macOS / Linux**

```bash
source .venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Apply database migrations

```bash
python manage.py migrate
```

The repository includes an initial shop migration. If you change models during development, create and apply migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create an administrator account

```bash
python manage.py createsuperuser
```

Follow the prompts to set a username and password.

### 5. Start the development server

```bash
python manage.py runserver
```

Open <http://127.0.0.1:8000/> for the storefront and <http://127.0.0.1:8000/admin/> for Django admin. The development server is not intended for production.

## Admin usage

The admin site is enabled in the URL configuration, so a superuser can sign in at `/admin/`. **At present, this repository has no `apps/shop/admin.py`, so the `Category` and `Product` models are not registered and will not appear there.** To manage them through the admin, create `apps/shop/admin.py` with:

```python
from django.contrib import admin
from .models import Category, Product

admin.site.register(Category)
admin.site.register(Product)
```

After restarting the development server, sign in with the superuser credentials. Create categories first, then add products and assign each product to a category. Only products with `available=True` are shown on the public storefront.

## Routes

| URL pattern | Name | Behavior |
|---|---|---|
| `/` | `shop:list` | Lists available products. Supports `?q=<text>` for name search and `?category=<category-slug>` for filtering. |
| `/category/<slug>/` | `shop:filter` | Lists available products belonging to the category identified by its slug. |
| `/product/<slug>/` | `shop:detail` | Shows the detail page for an available product. |
| `/admin/` | Django admin | Django's administration interface (shop models require registration as described above). |

The product detail URL is **`/product/<slug>/`**, not `/products/<slug>/`. These routes are defined in `config/urls.py` and `apps/shop/urls.py`.

## Product and category models

Models live in `apps/shop/models.py`.

- **Category**: unique name and slug, optional description, alphabetical default ordering. The slug allows Unicode, which is useful for Persian URLs.
- **Product**: belongs to a category through a required `ForeignKey` with `on_delete=PROTECT`; has a unique slug, description, integer-valued `DecimalField` price (labeled Toman), optional external `image_url`, availability flag, and created/updated timestamps. Products are ordered newest first.
- `Product.get_absolute_url()` resolves to the named `shop:detail` route.
- Product detail and storefront queries exclude unavailable products. Category deletion is protected while products still refer to it.

Prices are stored with zero decimal places; adapt the field and display logic if the business requires fractional units or a different currency convention.

## Static assets and templates

- Stylesheet: `static/css/site.css`, referenced using Django's `{% static %}` tag in `templates/base.html`.
- Shared layout: `templates/base.html`.
- Shop pages: `templates/shop/listing.html` and `templates/shop/detail.html`.
- Product images are currently optional external URLs stored in `Product.image_url`; there is no configured user-upload/media storage workflow.

For production, configure `STATIC_ROOT` and run `python manage.py collectstatic`; serve collected assets through an appropriate web server or storage/CDN. Configure uploaded media separately if uploads are added.

## Configuration and security

The checked-in `config/settings.py` is development-oriented. In particular, its `DEBUG=True`, empty `ALLOWED_HOSTS`, and locally configured `SECRET_KEY` are **not production-safe**. Before deployment:

1. Set `DEBUG=False`.
2. Load a newly generated, secret `SECRET_KEY` from the deployment environment; do not commit secrets.
3. Set `ALLOWED_HOSTS` to the exact hostnames that serve the application.
4. Review HTTPS, secure cookie, CSRF trusted-origin, database, logging, and static/media settings for the deployment environment.
5. Keep dependencies updated and run Django's deployment checks, for example `python manage.py check --deploy` with production settings.

A typical deployment should use environment-specific settings or a dedicated configuration mechanism rather than editing secrets into source control. The current project settings do not yet read these values from environment variables.

## Project tree

```text
decorate_interior/
├── manage.py
├── requirements.txt
├── db.sqlite3                 # local database file (if present)
├── config/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── apps/
│   └── shop/
│       ├── models.py
│       ├── views.py
│       ├── urls.py
│       └── migrations/
├── templates/
│   ├── base.html
│   └── shop/
│       ├── listing.html
│       └── detail.html
└── static/
    └── css/site.css
```

## Development workflow

1. Activate the virtual environment and install requirements.
2. Make a focused change in the relevant app, template, or stylesheet.
3. For model changes, run `python manage.py makemigrations` and `python manage.py migrate`.
4. Run checks with `python manage.py check` and manually exercise affected pages/admin flows.
5. Keep secrets, local virtual environments, and generated production assets out of commits.

Automated tests have not yet been added. New behavior should include tests using Django's test framework.

## Troubleshooting

- **`No module named django`**: activate the virtual environment and run `pip install -r requirements.txt`.
- **Migration/table errors**: run `python manage.py migrate`; after model edits, run `makemigrations` first.
- **Admin login works but shop models are missing**: create `apps/shop/admin.py` and register the models as shown in [Admin usage](#admin-usage).
- **A product/category page returns 404**: confirm the slug exists; product detail pages intentionally only show available products.
- **Static CSS is missing**: check `static/css/site.css`, `STATIC_URL` and template static tags. Use `collectstatic` in deployment.
- **`DisallowedHost`**: add the request hostname to `ALLOWED_HOSTS` (do not use a permissive wildcard in production).
- **Cannot activate a Windows virtual environment**: use the Command Prompt activation command above, or follow your organization's PowerShell execution policy.

## Roadmap ideas

- Add admin registration and useful list filters/search.
- Add automated tests for views, models, search, and category filtering.
- Introduce product image uploads and production-grade media storage.
- Add pagination, richer product attributes, and accessible storefront improvements.
- Add cart, checkout, order management, and payment integrations if the project scope requires them.
- Add environment-based settings and a documented production deployment workflow.

## License and inherited template attribution

No license is asserted here for this project or its inherited design assets. The interface appears to derive from a Moso/Tooplate template: **verify the original template's current license and attribution requirements before redistribution or deployment. Preserve any required credit/attribution and do not remove notices unless the verified terms explicitly permit it.** Also verify the license of any other third-party assets. Add a project license only after confirming you have the rights to do so.

## Contributing

Contributions and focused bug reports are welcome. Before opening a pull request:

- Describe the motivation and user-visible effect of the change.
- Keep changes scoped and follow the existing Django app structure and naming conventions.
- Include or update tests for behavioral changes, and run `python manage.py check` (plus relevant tests and migrations).
- Never include credentials, production data, or unlicensed assets.
- For UI/template changes, include a brief screenshot or reproduction notes where useful.
