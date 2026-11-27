# بخش اول: سبد خرید برای Decorate Interior

این بسته یک سبد خرید سمت مرورگر (بدون وابستگی خارجی) اضافه می‌کند. اقلام در `localStorage` مرورگر ذخیره می‌شوند؛ بنابراین بین بارگذاری صفحات همان دامنه باقی می‌مانند. این بخش اتصال به درگاه پرداخت یا ثبت سفارش سمت سرور نیست.

## فایل‌ها

- `js/cart.js` — API سبد خرید، ذخیره‌سازی، محاسبه جمع، و پنل/کشوی نمایش سبد.
- `js/cart-auto-hook.js` — اتصال خودکار دکمه‌های سبد و «افزودن به سبد» از طریق ویژگی‌های HTML.

## نصب در پروژه

۱. پوشه `js` داخل ZIP را به ریشه پروژه‌تان کپی کنید (اگر پوشه‌ای با همین نام دارید، فقط این دو فایل را در آن قرار دهید).

۲. در `index.html` و هر صفحه فروشگاه/محصولی که دکمه‌های سبد دارد، پیش از `</body>` این دو اسکریپت را با همین ترتیب اضافه کنید:

```html
<script src="js/cart.js" defer></script>
<script src="js/cart-auto-hook.js" defer></script>
```

اگر صفحه داخل زیرپوشه است، مسیر `src` را متناسب با ساختار پروژه تنظیم کنید. وجود `defer` باعث اجرای اسکریپت پس از تجزیه HTML می‌شود.

۳. دکمه بازکردن سبد را به هدر اضافه کنید (یا ویژگی `data-cart-open` را به دکمه موجود بدهید):

```html
<button type="button" data-cart-open>
  سبد خرید <span data-cart-count>0</span>
</button>
```

در صورت داشتن دکمه موجود با کلاس `cart-button`، `shopping-cart-button` یا شناسه `cart-button`، اسکریپت اتصال آن را نیز می‌گیرد. برای نمایش تعداد اقلام، `data-cart-count` را روی عنصر شمارنده بگذارید.

۴. در کارت هر محصول، اطلاعات محصول را روی دکمه افزودن قرار دهید. نام کلاس‌های شناخته‌شده: `add-to-cart`، `add-to-cart-btn`، `product-add-to-cart`؛ یا از `data-cart-add` استفاده کنید:

```html
<div data-product>
  <input type="number" name="quantity" value="1" min="1">
  <button type="button" class="add-to-cart"
          data-id="lamp-01"
          data-name="چراغ رومیزی"
          data-price="1250000"
          data-image="images/lamp.jpg">
    افزودن به سبد
  </button>
</div>
```

`data-price` باید عدد خالص (بدون جداکننده و واحد پول) باشد. `data-image` اختیاری است. اگر صفحه محصول مقدار/تعداد دیگری دارد، آن را در `input[name="quantity"]` یا `input[data-quantity]` در همان والد `[data-product]` قرار دهید. هر محصول باید شناسه یکتای ثابت داشته باشد.

## استفاده برنامه‌نویسی

ماژول از طریق `window.DecorCart` در دسترس است:

```js
DecorCart.addItem({ id: 'lamp-01', name: 'چراغ رومیزی', price: 1250000, image: 'images/lamp.jpg' }, 1);
DecorCart.open();                 // بازکردن پنل
DecorCart.getItems();             // آرایه اقلام
DecorCart.getCount();             // مجموع تعدادها
DecorCart.getTotal();             // جمع قیمت‌ها
DecorCart.updateQuantity('lamp-01', 2);
DecorCart.removeItem('lamp-01');
DecorCart.clear();
```

با تغییر سبد رویداد `decor:cart-change` روی `window` ارسال می‌شود؛ جزئیات رویداد شامل `items`، `total` و `count` است. کلید ذخیره‌سازی `decorateInteriorCart` است.

## بررسی و نکته‌ها

- پنل و استایل پایه آن به‌صورت خودکار ساخته می‌شوند و از `localStorage` استفاده می‌کنند؛ اجرای سایت با `file://` ممکن است محدودیت ذخیره‌سازی مرورگر داشته باشد، پس پروژه را از طریق وب‌سرور/Live Server اجرا کنید.
- قیمت‌ها در این نسخه با واحد نمایشی تومان و ارقام فارسی نشان داده می‌شوند. مقدار `price` همچنان عدد خام است؛ اگر قیمت‌های پروژه ریال هستند، متن واحد را در `js/cart.js` متناسب کنید.
- برای پرداخت واقعی، موجودی/قیمت/سفارش باید در سرور اعتبارسنجی شود؛ داده‌های مرورگر قابل اعتماد نیستند.
- کلاس‌های CSS با پیشوند `decor-cart-` تعریف شده‌اند تا تداخل با قالب سایت کم شود.

## اسنیپت اتصال خودکار

محتوای کامل اسنیپت در `js/cart-auto-hook.js` است. آن را پس از `cart.js` بارگذاری کنید؛ نیازی به کپی جداگانه در اسکریپت اصلی پروژه نیست. الگوهای پذیرفته‌شده برای افزودن محصول: `data-cart-add`، `.add-to-cart`، `.add-to-cart-btn` و `.product-add-to-cart`.
