
const cartItemsContainer = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const cartSummary = document.getElementById("cartSummary");

const cartItemCount = document.getElementById("cartItemCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const deliveryFee = document.getElementById("deliveryFee");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");

const DELIVERY_CHARGE = 50;
const FREE_DELIVERY_LIMIT = 999;

function renderCart() {
  const validCartItems = cart
    .map(item => ({
      ...item,
      product: products.find(product => product.id === item.id)
    }))
    .filter(item => item.product && item.quantity > 0);

  const totalQuantity = validCartItems.reduce(
    (total, item) => total + item.quantity, 0
  );

  const subtotal = validCartItems.reduce(
    (total, item) => total + item.product.price * item.quantity, 0
  );

  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_LIMIT
    ? 0
    : DELIVERY_CHARGE;

  const total = subtotal + delivery;

  cartItemCount.textContent = `(${totalQuantity})`;
  cartSubtotal.textContent = `₹${subtotal}`;
  deliveryFee.textContent = delivery === 0 && subtotal > 0
    ? "FREE"
    : `₹${delivery}`;
  cartTotal.textContent = `₹${total}`;

  if (validCartItems.length === 0) {
    cartItemsContainer.innerHTML = "";
    emptyCart.hidden = false;
    cartSummary.hidden = true;
    return;
  }

  emptyCart.hidden = true;
  cartSummary.hidden = false;

  cartItemsContainer.innerHTML = validCartItems.map(item => `
    <article class="cart-item">
      <div class="cart-item-art theme-${item.product.theme}">
        <span>${item.product.emoji}</span>
      </div>

      <div class="cart-item-info">
        <span class="product-category">${item.product.category}</span>
        <h3>
          <a href="product.html?id=${item.product.id}">
            ${item.product.name}
          </a>
        </h3>
        <strong>₹${item.product.price}</strong>

        <div class="cart-item-controls">
          <div class="quantity-control">
            <button data-decrease="${item.product.id}"
              aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button data-increase="${item.product.id}"
              aria-label="Increase quantity">+</button>
          </div>

          <button class="remove-item"
            data-remove="${item.product.id}">
            Remove
          </button>
        </div>
      </div>

      <strong class="cart-item-total">
        ₹${item.product.price * item.quantity}
      </strong>
    </article>
  `).join("");

  updateCounters();
}

cartItemsContainer.addEventListener("click", event => {
  const increaseButton = event.target.closest("[data-increase]");
  const decreaseButton = event.target.closest("[data-decrease]");
  const removeButton = event.target.closest("[data-remove]");

  if (increaseButton) {
    const id = Number(increaseButton.dataset.increase);
    addToCart(id);
    renderCart();
  }

  if (decreaseButton) {
    const id = Number(decreaseButton.dataset.decrease);
    const item = cart.find(item => item.id === id);

    if (item) {
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        cart = cart.filter(item => item.id !== id);
      }

      window.cart = cart;
      saveData();
      updateCounters();
      renderCart();
    }
  }

  if (removeButton) {
    const id = Number(removeButton.dataset.remove);
    cart = cart.filter(item => item.id !== id);

    window.cart = cart;
    saveData();
    updateCounters();
    renderCart();
    showToast("Treat removed from your bag");
  }
});

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) return;
  window.location.href = "checkout.html";
});

renderCart();
