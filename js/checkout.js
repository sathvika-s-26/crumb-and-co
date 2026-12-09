
const checkoutForm = document.getElementById("checkoutForm");
const checkoutEmpty = document.getElementById("checkoutEmpty");
const checkoutItems = document.getElementById("checkoutItems");

const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutDelivery = document.getElementById("checkoutDelivery");
const checkoutTotal = document.getElementById("checkoutTotal");

const checkoutDeliveryCharge = 50;
const checkoutFreeLimit = 999;

// Safely display customer/customisation text
function escapeCheckoutHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Get regular and custom cake products
function getCheckoutData() {
  return cart
    .map(item => ({
      ...item,
      product: item.product || products.find(
        product => product.id === item.id
      )
    }))
    .filter(item => item.product && item.quantity > 0);
}

// Show custom cake details
function getCheckoutDescription(item) {
  if (!item.customDetails) return "";

  const details = item.customDetails;

  const decorations = details.decorations.length
    ? details.decorations.join(", ")
    : "None";

  return `
    <small class="checkout-custom-details">
      Flavour: ${escapeCheckoutHTML(details.flavour)}<br>
      Size: ${escapeCheckoutHTML(details.size)}<br>
      Frosting: ${escapeCheckoutHTML(details.frosting)}<br>
      Decorations: ${escapeCheckoutHTML(decorations)}
      ${details.message
        ? `<br>Message: "${escapeCheckoutHTML(details.message)}"`
        : ""}
    </small>
  `;
}

// Render checkout summary
function renderCheckout() {
  const items = getCheckoutData();

  if (items.length === 0) {
    checkoutForm.hidden = true;
    checkoutEmpty.hidden = false;
    return;
  }

  checkoutForm.hidden = false;
  checkoutEmpty.hidden = true;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const delivery = subtotal >= checkoutFreeLimit
    ? 0
    : checkoutDeliveryCharge;

  checkoutItems.innerHTML = items.map(item => `
    <div class="checkout-item">
      <span>${escapeCheckoutHTML(item.product.emoji)}</span>

      <div class="checkout-item-info">
        <strong>${escapeCheckoutHTML(item.product.name)}</strong>
        <small>Qty: ${item.quantity}</small>
        ${getCheckoutDescription(item)}
      </div>

      <strong>
        ₹${item.product.price * item.quantity}
      </strong>
    </div>
  `).join("");

  checkoutSubtotal.textContent = `₹${subtotal}`;

  checkoutDelivery.textContent = delivery === 0
    ? "FREE"
    : `₹${delivery}`;

  checkoutTotal.textContent = `₹${subtotal + delivery}`;
}

// Field validation
function validateField(field) {
  const errorElement = field.parentElement.querySelector(".field-error");
  let error = "";

  if (field.required && !field.value.trim()) {
    error = "This field is required.";
  } else if (
    field.id === "customerName" &&
    field.value.trim().length < 2
  ) {
    error = "Please enter your full name.";
  } else if (
    field.id === "customerEmail" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
  ) {
    error = "Please enter a valid email address.";
  } else if (
    field.id === "customerPhone" &&
    !/^[6-9]\d{9}$/.test(field.value.trim())
  ) {
    error = "Enter a valid 10-digit mobile number.";
  } else if (
    field.id === "pincode" &&
    !/^[1-9]\d{5}$/.test(field.value.trim())
  ) {
    error = "Enter a valid 6-digit PIN code.";
  }

  if (errorElement) {
    errorElement.textContent = error;
  }

  field.classList.toggle("invalid-field", Boolean(error));

  return !error;
}

// Clear errors while typing
checkoutForm
  .querySelectorAll("input[required], textarea[required]")
  .forEach(field => {
    field.addEventListener("input", () => validateField(field));
    field.addEventListener("blur", () => validateField(field));
  });

// Place order
checkoutForm.addEventListener("submit", event => {
  event.preventDefault();

  const fields = checkoutForm.querySelectorAll(
    "input[required], textarea[required]"
  );

  let isValid = true;

  fields.forEach(field => {
    if (!validateField(field)) {
      isValid = false;
    }
  });

  if (!isValid) {
    const firstInvalid = checkoutForm.querySelector(".invalid-field");

    if (firstInvalid) firstInvalid.focus();

    return;
  }

  const items = getCheckoutData();

  if (items.length === 0) {
    renderCheckout();
    return;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const delivery = subtotal >= checkoutFreeLimit
    ? 0
    : checkoutDeliveryCharge;

  // Create order details
  const order = {
    orderId: "CC" + Date.now().toString().slice(-8),

    date: new Date().toLocaleString("en-IN"),

    customer: {
      name: document.getElementById("customerName").value.trim(),
      email: document.getElementById("customerEmail").value.trim(),
      phone: document.getElementById("customerPhone").value.trim()
    },

    address: {
      street: document.getElementById("address").value.trim(),
      city: document.getElementById("city").value.trim(),
      pincode: document.getElementById("pincode").value.trim(),
      note: document.getElementById("deliveryNote").value.trim()
    },

    items: items.map(item => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      emoji: item.product.emoji,

      // Preserve custom cake selections
      customDetails: item.customDetails || null
    })),

    subtotal,
    delivery,
    total: subtotal + delivery
  };

  // Save demo order
  localStorage.setItem("crumbLastOrder", JSON.stringify(order));

  // Clear cart after successful demo order
  cart = [];
  window.cart = cart;

  saveData();
  updateCounters();

  window.location.href = "order-success.html";
});

renderCheckout();
