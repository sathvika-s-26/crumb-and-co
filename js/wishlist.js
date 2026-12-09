
const wishlistGrid = document.getElementById("wishlistGrid");
const emptyWishlist = document.getElementById("emptyWishlist");
const wishlistItemCount = document.getElementById("wishlistItemCount");

function renderWishlist() {
  const savedProducts = products.filter(product =>
    wishlist.includes(product.id)
  );

  wishlistItemCount.textContent = `(${savedProducts.length})`;

  if (savedProducts.length === 0) {
    wishlistGrid.innerHTML = "";
    wishlistGrid.hidden = true;
    emptyWishlist.hidden = false;
    return;
  }

  wishlistGrid.hidden = false;
  emptyWishlist.hidden = true;

  wishlistGrid.innerHTML = savedProducts.map(product => `
    <article class="product-card wishlist-product-card">
      <div class="product-art theme-${product.theme}">
        ${product.label
          ? `<span class="product-label">${product.label}</span>`
          : ""}

        <button class="wishlist-button is-saved"
          data-remove-wishlist="${product.id}"
          aria-label="Remove ${product.name} from wishlist">
          ♥
        </button>

        <a href="product.html?id=${product.id}"
          class="wishlist-product-image">
          <span class="product-emoji">${product.emoji}</span>
        </a>
      </div>

      <div class="product-info">
        <span class="product-category">${product.category}</span>

        <a class="product-name"
          href="product.html?id=${product.id}">
          ${product.name}
        </a>

        <p class="product-description">${product.description}</p>

        <div class="product-bottom">
          <span class="product-price">₹${product.price}</span>
          <button class="add-button"
            data-move-to-cart="${product.id}">
            Add to bag
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

wishlistGrid.addEventListener("click", event => {
  const removeButton = event.target.closest("[data-remove-wishlist]");
  const cartButton = event.target.closest("[data-move-to-cart]");

  if (removeButton) {
    const id = Number(removeButton.dataset.removeWishlist);
    toggleWishlist(id);
    renderWishlist();
  }

  if (cartButton) {
    const id = Number(cartButton.dataset.moveToCart);

    addToCart(id);
    toggleWishlist(id);
    renderWishlist();

    showToast("Treat moved to your shopping bag! ♡");
  }
});

renderWishlist();
