/*
 * Decorate Interior — Part 1: Shopping cart
 * Vanilla JS, no dependencies. Safe to include with defer or at the end of body.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'decorateInteriorCart';
  const CHANGE_EVENT = 'decor:cart-change';
  const DEFAULT_CURRENCY = 'تومان';

  function readCart() {
    try {
      const parsed = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeItem).filter(Boolean);
    } catch (_) { return []; }
  }

  function normalizeItem(item) {
    if (!item || typeof item !== 'object') return null;
    const id = String(item.id || '').trim();
    const name = String(item.name || '').trim();
    const price = Number(item.price);
    const quantity = Math.floor(Number(item.quantity));
    if (!id || !name || !Number.isFinite(price) || price < 0 || !Number.isFinite(quantity) || quantity < 1) return null;
    return { id, name, price, quantity, image: item.image ? String(item.image) : '' };
  }

  function save(items) {
    const cleaned = items.map(normalizeItem).filter(Boolean);
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned)); }
    catch (error) { console.warn('سبد خرید در مرورگر ذخیره نشد:', error); }
    global.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { items: getItems(), total: getTotal(), count: getCount() } }));
    return getItems();
  }

  function getItems() { return readCart(); }
  function getCount() { return getItems().reduce((sum, item) => sum + item.quantity, 0); }
  function getTotal() { return getItems().reduce((sum, item) => sum + item.price * item.quantity, 0); }

  function addItem(product, quantity) {
    if (!product || product.id == null || !product.name || !Number.isFinite(Number(product.price)) || Number(product.price) < 0) {
      throw new TypeError('محصول باید id، name و price معتبر داشته باشد.');
    }
    const id = String(product.id);
    const amount = Math.max(1, Math.floor(Number(quantity == null ? 1 : quantity) || 1));
    const items = getItems();
    const existing = items.find(item => item.id === id);
    if (existing) existing.quantity += amount;
    else items.push(normalizeItem({ id, name: product.name, price: Number(product.price), quantity: amount, image: product.image || '' }));
    save(items);
    return getItems();
  }

  function updateQuantity(id, quantity) {
    const amount = Math.floor(Number(quantity));
    if (!Number.isFinite(amount)) return getItems();
    if (amount <= 0) return removeItem(id);
    return save(getItems().map(item => item.id === String(id) ? Object.assign({}, item, { quantity: amount }) : item));
  }

  function removeItem(id) { return save(getItems().filter(item => item.id !== String(id))); }
  function clear() { return save([]); }
  function formatPrice(value) { return new Intl.NumberFormat('fa-IR').format(value) + ' ' + DEFAULT_CURRENCY; }

  function ensureDrawer() {
    let drawer = document.getElementById('decor-cart-drawer');
    if (drawer) return drawer;
    drawer = document.createElement('section');
    drawer.id = 'decor-cart-drawer';
    drawer.className = 'decor-cart-drawer';
    drawer.setAttribute('aria-label', 'سبد خرید');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = '<div class="decor-cart-backdrop" data-cart-close></div>' +
      '<div class="decor-cart-panel" role="dialog" aria-modal="true" aria-labelledby="decor-cart-title">' +
      '<header class="decor-cart-header"><h2 id="decor-cart-title">سبد خرید</h2><button type="button" class="decor-cart-close" aria-label="بستن سبد خرید" data-cart-close>&times;</button></header>' +
      '<div class="decor-cart-items" aria-live="polite"></div>' +
      '<footer class="decor-cart-footer"><p>جمع کل: <strong class="decor-cart-total"></strong></p><button type="button" class="decor-cart-clear">خالی کردن سبد</button></footer></div>';
    document.body.appendChild(drawer);
    const style = document.createElement('style');
    style.textContent = '.decor-cart-drawer{position:fixed;inset:0;z-index:99999;visibility:hidden;pointer-events:none;font-family:inherit}.decor-cart-drawer.is-open{visibility:visible;pointer-events:auto}.decor-cart-backdrop{position:absolute;inset:0;background:#0008;opacity:0;transition:opacity .2s}.is-open .decor-cart-backdrop{opacity:1}.decor-cart-panel{position:absolute;inset-block:0;inset-inline-end:0;width:min(420px,100%);background:#fff;color:#222;box-shadow:0 0 30px #0002;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;transform:translateX(105%);transition:transform .25s;direction:rtl}.is-open .decor-cart-panel{transform:translateX(0)}.decor-cart-header,.decor-cart-footer{display:flex;align-items:center;justify-content:space-between;gap:12px}.decor-cart-header{border-bottom:1px solid #eee}.decor-cart-close{font-size:28px;border:0;background:none;cursor:pointer}.decor-cart-items{overflow:auto;flex:1}.decor-cart-row{display:grid;grid-template-columns:56px 1fr auto;gap:10px;padding:14px 0;border-bottom:1px solid #eee;align-items:center}.decor-cart-row img{width:56px;height:56px;object-fit:cover}.decor-cart-row h3{font-size:15px;margin:0 0 6px}.decor-cart-row p{margin:0;font-size:13px}.decor-cart-qty{width:58px;padding:6px}.decor-cart-remove,.decor-cart-clear{cursor:pointer}.decor-cart-footer{border-top:1px solid #eee;padding-top:12px;flex-wrap:wrap}.decor-cart-empty{padding:28px 0;text-align:center}.decor-cart-badge{display:inline-flex;align-items:center;justify-content:center;min-width:1.5em;border-radius:99px}.cart-locked{overflow:hidden}';
    document.head.appendChild(style);
    drawer.addEventListener('click', event => {
      if (event.target.closest('[data-cart-close]')) close();
      const remove = event.target.closest('[data-cart-remove]');
      if (remove) removeItem(remove.getAttribute('data-cart-remove'));
      if (event.target.closest('.decor-cart-clear')) clear();
    });
    drawer.addEventListener('change', event => {
      const input = event.target.closest('[data-cart-qty]');
      if (input) updateQuantity(input.getAttribute('data-cart-qty'), input.value);
    });
    return drawer;
  }

  function render() {
    if (!document.body) return;
    const drawer = ensureDrawer();
    const list = drawer.querySelector('.decor-cart-items');
    const items = getItems();
    if (!items.length) list.innerHTML = '<p class="decor-cart-empty">سبد خرید شما خالی است.</p>';
    else {
      list.replaceChildren(...items.map(item => {
        const row = document.createElement('article'); row.className = 'decor-cart-row';
        if (item.image) { const img = document.createElement('img'); img.src = item.image; img.alt = item.name; row.appendChild(img); }
        else { const spacer = document.createElement('span'); row.appendChild(spacer); }
        const details = document.createElement('div');
        const title = document.createElement('h3'); title.textContent = item.name;
        const price = document.createElement('p'); price.textContent = formatPrice(item.price);
        details.append(title, price);
        const controls = document.createElement('div');
        const qty = document.createElement('input'); qty.type = 'number'; qty.min = '0'; qty.step = '1'; qty.value = String(item.quantity); qty.className = 'decor-cart-qty'; qty.setAttribute('aria-label', 'تعداد ' + item.name); qty.setAttribute('data-cart-qty', item.id);
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'decor-cart-remove'; remove.textContent = 'حذف'; remove.setAttribute('data-cart-remove', item.id);
        controls.append(qty, remove); row.append(details, controls); return row;
      }));
    }
    drawer.querySelector('.decor-cart-total').textContent = formatPrice(getTotal());
    document.querySelectorAll('[data-cart-count], .decor-cart-badge').forEach(el => { el.textContent = String(getCount()); el.setAttribute('aria-label', 'تعداد اقلام سبد: ' + getCount()); });
  }

  function open() { render(); const drawer = ensureDrawer(); drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('cart-locked'); }
  function close() { const drawer = document.getElementById('decor-cart-drawer'); if (!drawer) return; drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('cart-locked'); }

  const Cart = { addItem, getItems, getCount, getTotal, updateQuantity, removeItem, clear, open, close, render, storageKey: STORAGE_KEY };
  global.DecorCart = Cart;
  global.addEventListener('storage', event => { if (event.key === STORAGE_KEY) render(); });
  global.addEventListener(CHANGE_EVENT, render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true }); else render();
})(window);
