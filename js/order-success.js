
const orderDetails = document.getElementById("orderDetails");
const noOrder = document.getElementById("noOrder");
const successActions = document.getElementById("successActions");

function renderOrderConfirmation() {
  let order;

  try {
    order = JSON.parse(localStorage.getItem("crumbLastOrder"));
  } catch {
    order = null;
  }

  if (!order || !order.items || order.items.length === 0) {
    orderDetails.hidden = true;
    successActions.hidden = true;
    noOrder.hidden = false;
    return;
  }

  document.getElementById("orderId").textContent = order.orderId;
  document.getElementById("orderDate").textContent = order.date;

  document.getElementById("customerDetails").innerHTML = `
    <strong>${escapeHTML(order.customer.name)}</strong><br>
    ${escapeHTML(order.customer.email)}<br>
    ${escapeHTML(order.customer.phone)}
  `;

  document.getElementById("deliveryAddress").innerHTML = `
    ${escapeHTML(order.address.street)}<br>
    ${escapeHTML(order.address.city)} - ${escapeHTML(order.address.pincode)}
    ${order.address.note
      ? `<br><small>Note: ${escapeHTML(order.address.note)}</small>`
      : ""}
  `;

  document.getElementById("successItems").innerHTML =
    order.items.map(item => `
      <div class="success-item">
        <span>${escapeHTML(item.emoji)}</span>
        <div>
          <strong>${escapeHTML(item.name)}</strong>
          <small>Qty: ${item.quantity}</small>
        </div>
        <strong>₹${item.price * item.quantity}</strong>
      </div>
    `).join("");

  document.getElementById("successTotal").textContent = `₹${order.total}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

renderOrderConfirmation();
