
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


// Get product details for regular and custom cart items
function getCartProduct(item) {
  return item.product ||
    products.find(product => product.id === item.id);
}


// Safely display text
function escapeCartHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}


// Display custom cake details
function getCustomDescription(item) {

  if (!item.customDetails) return "";

  const details = item.customDetails;

  return `
    <div class="custom-cart-details">
      <small>Flavour: ${escapeCartHTML(details.flavour)}</small>
      <small>Size: ${escapeCartHTML(details.size)} kg</small>
      <small>Frosting: ${escapeCartHTML(details.frosting)}</small>
      <small>Decorations: ${escapeCartHTML(
        details.decorations.length
          ? details.decorations.join(", ")
          : "None"
      )}</small>
      ${details.message
        ? `<small>Message: "${escapeCartHTML(details.message)}"</small>`
        : ""}
    </div>
  `;
}


// Render shopping bag
function renderCart() {

  const validCartItems = cart
    .map(item => ({
      ...item,
      product: getCartProduct(item)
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

    updateCounters();
    return;
  }

  emptyCart.hidden = true;
  cartSummary.hidden = false;

  cartItemsContainer.innerHTML = validCartItems.map(item => {

    const product = item.product;
    const itemId = String(item.id);
    const isCustom = Boolean(item.customDetails);

    return `
      <article class="cart-item">

        <div class="cart-item-art ${
          isCustom ? "theme-strawberry" : `theme-${product.theme}`
        }">
          <span>${escapeCartHTML(product.emoji)}</span>
        </div>

        <div class="cart-item-info">

          <span class="product-category">
            ${isCustom ? "CUSTOM CAKE" : escapeCartHTML(product.category)}
          </span>

          <h3>
            ${
              isCustom
                ? escapeCartHTML(product.name)
                : `<a href="product.html?id=${encodeURIComponent(product.id)}">
                    ${escapeCartHTML(product.name)}
                  </a>`
            }
          </h3>

          <strong>₹${product.price}</strong>

          ${getCustomDescription(item)}

          <div class="cart-item-controls">

            <div class="quantity-control">

              <button data-decrease="${escapeCartHTML(itemId)}"
                aria-label="Decrease quantity">−</button>

              <span>${item.quantity}</span>

              <button data-increase="${escapeCartHTML(itemId)}"
                aria-label="Increase quantity">+</button>

            </div>

            <button class="remove-item"
              data-remove="${escapeCartHTML(itemId)}">
              Remove
            </button>

          </div>

        </div>

        <strong class="cart-item-total">
          ₹${product.price * item.quantity}
        </strong>

      </article>
    `;

  }).join("");

  updateCounters();
}


// Handle cart buttons
cartItemsContainer.addEventListener("click", event => {

  const increaseButton = event.target.closest("[data-increase]");
  const decreaseButton = event.target.closest("[data-decrease]");
  const removeButton = event.target.closest("[data-remove]");

  if (increaseButton) {

    const id = increaseButton.dataset.increase;
    const item = cart.find(item => String(item.id) === id);

    if (item) {
      item.quantity++;

      window.cart = cart;
      saveData();
      updateCounters();
      renderCart();
    }

  }

  if (decreaseButton) {

    const id = decreaseButton.dataset.decrease;
    const item = cart.find(item => String(item.id) === id);

    if (item) {

      if (item.quantity > 1) {
        item.quantity--;
      } else {
        cart = cart.filter(item => String(item.id) !== id);
      }

      window.cart = cart;
      saveData();
      updateCounters();
      renderCart();
    }

  }

  if (removeButton) {

    const id = removeButton.dataset.remove;

    cart = cart.filter(item => String(item.id) !== id);

    window.cart = cart;
    saveData();
    updateCounters();
    renderCart();

    showToast("Treat removed from your bag");
  }

});


// Checkout navigation
checkoutButton.addEventListener("click", () => {

  if (cart.length === 0) return;

  window.location.href = "checkout.html";

});


renderCart();
