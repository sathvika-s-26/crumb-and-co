
document.addEventListener("DOMContentLoaded", () => {

  // Get saved data from localStorage
  function getSavedData(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  let cart = getSavedData("crumbCart");
  let wishlist = getSavedData("crumbWishlist");

  // Save data
  function saveData() {
    localStorage.setItem("crumbCart", JSON.stringify(cart));
    localStorage.setItem("crumbWishlist", JSON.stringify(wishlist));
  }

  // Toast notification
  let toastTimer;

  function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  }

  // Update header counters
  function updateCounters() {
    const cartCount = cart.reduce(
      (total, item) => total + item.quantity, 0
    );

    document.getElementById("cartCount").textContent = cartCount;
    document.getElementById("wishlistCount").textContent = wishlist.length;
  }

  // Render bestseller products
  function renderBestsellers() {
    const grid = document.getElementById("bestsellerGrid");

    if (!grid || typeof products === "undefined") return;

    const bestsellers = products.filter(
      product => product.label === "Bestseller"
    );

    grid.innerHTML = bestsellers.map(product => {
      const isSaved = wishlist.includes(product.id);

      return `
        <article class="product-card">

          <div class="product-art theme-${product.theme}">
            ${product.label ? `
              <span class="product-label">${product.label}</span>
            ` : ""}

            <button
              class="wishlist-button ${isSaved ? "is-saved" : ""}"
              data-wishlist="${product.id}"
              aria-label="${isSaved ? "Remove from" : "Add to"} wishlist"
              aria-pressed="${isSaved}"
            >
              ${isSaved ? "♥" : "♡"}
            </button>

            <span class="product-emoji">${product.emoji}</span>
          </div>

          <div class="product-info">
            <span class="product-category">${product.category}</span>

            <a
              class="product-name"
              href="product.html?id=${product.id}"
            >
              ${product.name}
            </a>

            <p class="product-description">
              ${product.description}
            </p>

            <div class="product-bottom">
              <span class="product-price">₹${product.price}</span>

              <button
                class="add-button"
                data-add="${product.id}"
              >
                + Add to bag
              </button>
            </div>
          </div>

        </article>
      `;
    }).join("");
  }

  // Add product to cart
  function addToCart(productId) {
    const product = products.find(
      item => item.id === productId
    );

    if (!product) return;

    const existingItem = cart.find(
      item => item.id === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        quantity: 1
      });
    }

    saveData();
    updateCounters();
    showToast(`${product.name} added to your bag! ♡`);
  }

  // Toggle wishlist
  function toggleWishlist(productId) {
    const product = products.find(
      item => item.id === productId
    );

    if (!product) return;

    if (wishlist.includes(productId)) {
      wishlist = wishlist.filter(
        id => id !== productId
      );

      showToast("Removed from your wishlist");
    } else {
      wishlist.push(productId);
      showToast(`${product.name} saved to your wishlist! ♡`);
    }

    saveData();
    updateCounters();
    renderBestsellers();
  }

  // Handle product card button clicks
  document.getElementById("bestsellerGrid")
    .addEventListener("click", event => {

      const addButton = event.target.closest("[data-add]");
      const wishlistButton = event.target.closest("[data-wishlist]");

      if (addButton) {
        addToCart(Number(addButton.dataset.add));
      }

      if (wishlistButton) {
        toggleWishlist(Number(wishlistButton.dataset.wishlist));
      }
    });

  // Mobile navigation
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Newsletter form
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterMessage = document.getElementById("newsletterMessage");

  newsletterForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("newsletterEmail").value.trim();

    if (!email) return;

    newsletterMessage.textContent =
      "You're on our sweet list! Thanks for joining. ♡";

    newsletterForm.reset();
  });

  // Current year
  document.getElementById("currentYear").textContent =
    new Date().getFullYear();

  // Initial page setup
  renderBestsellers();
  updateCounters();

});
