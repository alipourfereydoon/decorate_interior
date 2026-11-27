# راه‌اندازی پروژه Django (فارسی)

این پروژه فروشگاهی پایه برای مدیریت دسته‌بندی‌ها و محصولات با Django ORM است. دیتابیس پیش‌فرض SQLite است.

## ۱. ساخت محیط مجازی
در ترمینال، وارد پوشه‌ای شوید که فایل `manage.py` در آن قرار دارد:

```bash
python -m venv venv
```

فعال‌سازی در ویندوز:

```powershell
.\venv\Scripts\Activate.ps1
```

در macOS یا Linux:

```bash
source venv/bin/activate
```

## ۲. نصب وابستگی‌ها

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## ۳. ساخت جداول دیتابیس

```bash
python manage.py makemigrations shop
python manage.py migrate
```

## ۴. ایجاد کاربر مدیر (اختیاری)

```bash
python manage.py createsuperuser
```

برای مدیریت محصول و دسته‌بندی، مدل‌ها را در `apps/shop/models.py` تعریف کرده‌ایم. برای افزودن فرم مدیریت، ثبت مدل‌ها در `apps/shop/admin.py` انجام می‌شود؛ سپس می‌توانید داده‌ها را از شِل Django وارد کنید یا admin را فعال کنید.

## ۵. اجرای سرور توسعه

```bash
python manage.py runserver
```

صفحه فهرست در `http://127.0.0.1:8000/` و پنل مدیر در `http://127.0.0.1:8000/admin/` در دسترس است.

## قابلیت‌ها و مسیرها
- `/`: فهرست محصولات موجود، جست‌وجو بر اساس نام و فیلتر دسته‌بندی با query string.
- `/category/<slug>/`: فهرست محصولات یک دسته‌بندی.
- `/product/<slug>/`: جزئیات محصول.
- مدل‌های `Product` و `Category` با ForeignKey و QuerySetهای Django ORM.

برای وارد کردن محصولات، ابتدا دسته‌بندی بسازید و سپس محصولات را به آن متصل کنید. پیش از انتشار عمومی، `DEBUG` را خاموش کنید، `SECRET_KEY` را از متغیر محیطی بخوانید، `ALLOWED_HOSTS` را تنظیم کنید و فایل‌های استاتیک را برای محیط استقرار پیکربندی نمایید.
