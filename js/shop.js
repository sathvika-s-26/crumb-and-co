
const shopGrid = document.getElementById("shopProductGrid");
const searchInput = document.getElementById("productSearch");
const categoryFilters = document.getElementById("categoryFilters");
const sortSelect = document.getElementById("sortProducts");
const resultsCount = document.getElementById("resultsCount");
const noProducts = document.getElementById("noProducts");

let activeCategory = new URLSearchParams(window.location.search).get("category") || "all";
let searchTerm = "";
let sortType = "default";

function renderShop() {
  let filteredProducts = [...products];

  if (activeCategory !== "all") {
    filteredProducts = filteredProducts.filter(
      product => product.category.toLowerCase() === activeCategory
    );
  }

  if (searchTerm) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm)
    );
  }

  if (sortType === "low-high") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortType === "high-low") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortType === "name") {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  shopGrid.innerHTML = filteredProducts.map(product => `
    <article class="product-card">
      <a href="product.html?id=${product.id}" class="product-image ${product.theme || ""}">
        <span class="product-emoji">${product.emoji}</span>
        ${product.label ? `<span class="product-label">${product.label}</span>` : ""}
      </a>

      <button class="wishlist-btn" data-wishlist="${product.id}"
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
          <button class="add-cart-btn" data-cart="${product.id}">
            Add +
          </button>
        </div>
      </div>
    </article>
  `).join("");

  resultsCount.textContent =
    `${filteredProducts.length} delicious ${filteredProducts.length === 1 ? "treat" : "treats"}`;

  noProducts.hidden = filteredProducts.length !== 0;
  shopGrid.hidden = filteredProducts.length === 0;

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === activeCategory
    );
  });
}

categoryFilters.addEventListener("click", event => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;

  activeCategory = button.dataset.category;
  renderShop();
});

searchInput.addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderShop();
});

sortSelect.addEventListener("change", event => {
  sortType = event.target.value;
  renderShop();
});

shopGrid.addEventListener("click", event => {
  const cartButton = event.target.closest("[data-cart]");
  const wishlistButton = event.target.closest("[data-wishlist]");

  if (cartButton) {
    const id = Number(cartButton.dataset.cart);
    addToCart(id);
  }

  if (wishlistButton) {
    const id = Number(wishlistButton.dataset.wishlist);
    toggleWishlist(id);
    renderShop();
  }
});

renderShop();
