/* Automatically connects common cart buttons across shop and index pages.
   Product button example: <button class="add-to-cart" data-id="p1" data-name="چراغ" data-price="250000" data-image="images/lamp.jpg">افزودن</button>
   Open-cart trigger: <button data-cart-open>سبد خرید <span data-cart-count>0</span></button>
*/
document.addEventListener('click', function (event) {
  const openButton = event.target.closest('[data-cart-open], .cart-button, .shopping-cart-button, #cart-button');
  if (openButton) { event.preventDefault(); window.DecorCart.open(); return; }

  const addButton = event.target.closest('[data-cart-add], .add-to-cart, .add-to-cart-btn, .product-add-to-cart');
  if (!addButton || !window.DecorCart) return;
  event.preventDefault();
  const product = {
    id: addButton.dataset.id || addButton.dataset.productId,
    name: addButton.dataset.name || addButton.dataset.productName,
    price: addButton.dataset.price || addButton.dataset.productPrice,
    image: addButton.dataset.image || addButton.dataset.productImage || ''
  };
  const quantityInput = addButton.closest('[data-product]')?.querySelector('[data-quantity], input[name="quantity"]');
  try {
    window.DecorCart.addItem(product, quantityInput ? quantityInput.value : 1);
    const original = addButton.dataset.addedLabel || 'افزوده شد';
    const prior = addButton.textContent;
    addButton.textContent = original;
    window.setTimeout(() => { if (document.contains(addButton)) addButton.textContent = prior; }, 1200);
  } catch (error) { console.error(error); alert('اطلاعات محصول کامل نیست. ویژگی‌های data-id، data-name و data-price را بررسی کنید.'); }
});
