
const productDetail = document.getElementById("productDetail");
const relatedProducts = document.getElementById("relatedProducts");

const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));

const currentProduct = products.find(
  product => product.id === productId
);

let selectedQuantity = 1;

function renderProductDetails() {
  if (!currentProduct) {
    productDetail.innerHTML = `
      <div class="product-not-found">
        <span>🍰</span>
        <h2>Oops! This treat is missing.</h2>
        <p>We couldn't find the product you were looking for.</p>
        <a href="shop.html" class="primary-button">Back to Shop</a>
      </div>
    `;

    document.title = "Product Not Found | Crumb & Co.";
    return;
  }

  document.title = `${currentProduct.name} | Crumb & Co.`;

  const isSaved = wishlist.includes(currentProduct.id);

  productDetail.innerHTML = `
    <div class="product-detail-layout">

      <div class="detail-art theme-${currentProduct.theme}">
        <span class="detail-emoji">${currentProduct.emoji}</span>
        ${currentProduct.label ? `
          <span class="product-label">${currentProduct.label}</span>
        ` : ""}
      </div>

      <div class="detail-information">

        <p class="eyebrow">${currentProduct.category}</p>

        <h1>${currentProduct.name}</h1>

        <p class="detail-price">₹${currentProduct.price}</p>

        <p class="detail-description">
          ${currentProduct.description}
        </p>

        <div class="quantity-section">
          <label>Quantity</label>

          <div class="quantity-control">
            <button id="decreaseQuantity" aria-label="Decrease quantity">−</button>
            <span id="quantityValue">1</span>
            <button id="increaseQuantity" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <p class="detail-total">
          Total: <strong id="detailTotal">₹${currentProduct.price}</strong>
        </p>

        <div class="detail-actions">
          <button class="primary-button" id="detailAddCart">
            Add to bag
          </button>

          <button
            class="detail-wishlist ${isSaved ? "is-saved" : ""}"
            id="detailWishlist"
            aria-label="Toggle wishlist"
            aria-pressed="${isSaved}"
          >
            ${isSaved ? "♥ Saved" : "♡ Wishlist"}
          </button>
        </div>

        <p class="detail-note">
          ♡ Baked with love, just for your happy moments.
        </p>

      </div>
    </div>
  `;

  setupProductControls();
}

function updateQuantityDisplay() {
  document.getElementById("quantityValue").textContent =
    selectedQuantity;

  document.getElementById("detailTotal").textContent =
    `₹${currentProduct.price * selectedQuantity}`;
}

function setupProductControls() {
  document.getElementById("decreaseQuantity").addEventListener("click", () => {
    if (selectedQuantity > 1) {
      selectedQuantity--;
      updateQuantityDisplay();
    }
  });

  document.getElementById("increaseQuantity").addEventListener("click", () => {
    if (selectedQuantity < 20) {
      selectedQuantity++;
      updateQuantityDisplay();
    }
  });

  document.getElementById("detailAddCart").addEventListener("click", () => {
    addToCart(currentProduct.id, selectedQuantity);
  });

  document.getElementById("detailWishlist").addEventListener("click", () => {
    toggleWishlist(currentProduct.id);

    const button = document.getElementById("detailWishlist");
    const isSaved = wishlist.includes(currentProduct.id);

    button.textContent = isSaved ? "♥ Saved" : "♡ Wishlist";
    button.classList.toggle("is-saved", isSaved);
    button.setAttribute("aria-pressed", isSaved);
  });
}

function renderRelatedProducts() {
  if (!currentProduct) return;

  const related = products
    .filter(product =>
      product.category === currentProduct.category &&
      product.id !== currentProduct.id
    )
    .slice(0, 4);

  relatedProducts.innerHTML = related.map(product => `
    <article class="product-card">

      <a href="product.html?id=${product.id}"
        class="product-image ${product.theme || ""}">
        <span class="product-emoji">${product.emoji}</span>
      </a>

      <button class="wishlist-btn"
        data-related-wishlist="${product.id}"
        aria-label="Toggle wishlist">
        ${wishlist.includes(product.id) ? "♥" : "♡"}
      </button>

      <div class="product-info">
        <p class="product-category">${product.category}</p>

        <a href="product.html?id=${product.id}">
          <h3>${product.name}</h3>
        </a>

        <div class="product-card-bottom">
          <strong>₹${product.price}</strong>
          <button class="add-cart-btn" data-related-cart="${product.id}">
            Add +
          </button>
        </div>

      </div>
    </article>
  `).join("");
}

relatedProducts.addEventListener("click", event => {
  const cartButton = event.target.closest("[data-related-cart]");
  const wishlistButton = event.target.closest("[data-related-wishlist]");

  if (cartButton) {
    addToCart(Number(cartButton.dataset.relatedCart));
  }

  if (wishlistButton) {
    const id = Number(wishlistButton.dataset.relatedWishlist);

    toggleWishlist(id);
    renderRelatedProducts();
  }
});

renderProductDetails();
renderRelatedProducts();
