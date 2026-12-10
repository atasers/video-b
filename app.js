document.addEventListener('DOMContentLoaded', () => {
  const products = {
    lamp: { name: 'Лампа Купол', price: 6900 },
    book: { name: 'Блокнот Поля', price: 1280 },
    glass: { name: 'Стакан Грань', price: 840 }
  };

  const cart = new Map();

  const cartCount = document.querySelector('#cart-count');
  const announcement = document.querySelector('#announcement');
  const cartDialog = document.querySelector('dialog#cart');
  const cartItems = document.querySelector('#cart-items');
  const cartBottom = document.querySelector('#cart-bottom');
  const cartTotal = document.querySelector('#cart-total');
  const orderStatus = document.querySelector('#order-status');

  const formatPrice = (value) => `${value.toLocaleString('ru-RU')} ₽`;

  const getTotalCount = () => {
    let total = 0;
    cart.forEach((quantity) => {
      total += quantity;
    });
    return total;
  };

  const renderCart = () => {
    const totalCount = getTotalCount();
    cartCount.textContent = totalCount;
    cartItems.replaceChildren();

    if (totalCount === 0) {
      if (orderStatus.hidden) {
        const empty = document.createElement('p');
        empty.textContent = 'Корзина пуста. Добавьте что-нибудь из каталога.';
        cartItems.append(empty);
      }
      cartBottom.hidden = true;
      cartTotal.textContent = formatPrice(0);
      return;
    }

    cartBottom.hidden = false;
    let totalPrice = 0;

    cart.forEach((quantity, id) => {
      const product = products[id];
      if (!product) return;

      totalPrice += product.price * quantity;

      const row = document.createElement('div');
      row.className = 'cart-row';

      const info = document.createElement('div');

      const name = document.createElement('strong');
      name.textContent = product.name;

      const price = document.createElement('p');
      price.textContent = formatPrice(product.price);

      info.append(name, price);

      const controls = document.createElement('div');
      controls.className = 'stepper';

      const decrease = document.createElement('button');
      decrease.type = 'button';
      decrease.dataset.step = id + '-minus';
      decrease.textContent = '−';
      decrease.setAttribute('aria-label', `Уменьшить количество — ${product.name}`);
      decrease.addEventListener('click', () => {
        const nextQuantity = quantity - 1;
        if (nextQuantity <= 0) {
          cart.delete(id);
        } else {
          cart.set(id, nextQuantity);
        }
        renderAndRefocus(decrease.dataset.step);
      });

      const quantityValue = document.createElement('span');
      quantityValue.textContent = quantity;

      const increase = document.createElement('button');
      increase.type = 'button';
      increase.dataset.step = id + '-plus';
      increase.textContent = '+';
      increase.setAttribute('aria-label', `Увеличить количество — ${product.name}`);
      increase.addEventListener('click', () => {
        cart.set(id, Math.min(99, quantity + 1));
        renderAndRefocus(increase.dataset.step);
      });

      controls.append(decrease, quantityValue, increase);
      row.append(info, controls);
      cartItems.append(row);
    });

    cartTotal.textContent = formatPrice(totalPrice);
  };

  function renderAndRefocus(step) {
    renderCart();
    const buttons = Array.from(cartItems.querySelectorAll('button'));
    (buttons.find(button => button.dataset.step === step) || buttons[0] || document.querySelector('#close-cart')).focus();
  }

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.filter;

      document.querySelectorAll('[data-filter]').forEach((filterButton) => {
        filterButton.setAttribute('aria-pressed', String(filterButton === button));
      });

      document.querySelectorAll('[data-category]').forEach((item) => {
        item.hidden = selected !== 'all' && item.dataset.category !== selected;
      });
    });
  });

  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.add;
      const product = products[id];
      if (!product) return;

      orderStatus.hidden = true;
      cart.set(id, Math.min(99, (cart.get(id) || 0) + 1));
      announcement.textContent = `${product.name} добавлен в корзину`;
      renderCart();
    });
  });

  document.querySelector('#open-cart')?.addEventListener('click', () => {
    cartDialog?.showModal();
  });

  document.querySelector('#close-cart')?.addEventListener('click', () => {
    cartDialog?.close();
  });

  document.querySelector('#checkout')?.addEventListener('click', () => {
    if (!cart.size) return;
    orderStatus.textContent = 'Тестовый заказ оформлен. Списание и доставка не выполняются.';
    orderStatus.hidden = false;
    cart.clear();
    renderCart();
    document.querySelector('#close-cart').focus();
  });

  renderCart();
});
