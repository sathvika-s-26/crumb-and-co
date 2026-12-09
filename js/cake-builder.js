
document.addEventListener("DOMContentLoaded", () => {

  const cakeForm = document.getElementById("cakeBuilderForm");

  if (!cakeForm) return;

  // Preview elements
  const cakeIllustration = document.getElementById("cakeIllustration");
  const cakeTopLayer = document.getElementById("cakeTopLayer");
  const cakeBottomLayer = document.getElementById("cakeBottomLayer");
  const cakeDecoration = document.getElementById("cakeDecoration");
  const cakeTopper = document.getElementById("cakeTopper");
  const previewMessage = document.getElementById("previewMessage");

  // Other elements
  const cakeMessage = document.getElementById("cakeMessage");
  const messageCharacterCount = document.getElementById("messageCharacterCount");
  const cakePrice = document.getElementById("cakePrice");

  // Pricing
  const basePrices = {
    Vanilla: 599,
    Chocolate: 649,
    "Red Velvet": 699,
    Strawberry: 649
  };

  const sizeMultipliers = {
    "0.5": 1,
    "1": 1.7,
    "2": 2.8
  };

  const frostingPrices = {
    Buttercream: 0,
    "Chocolate Ganache": 80,
    "Whipped Cream": 50
  };

  const decorationPrices = {
    Sprinkles: 30,
    Strawberries: 50,
    Cherries: 40
  };

  // Cake flavour colours
  const flavourColours = {
    Vanilla: {
      top: "#F8DCC7",
      bottom: "#EFC6B0"
    },
    Chocolate: {
      top: "#80513D",
      bottom: "#603B30"
    },
    "Red Velvet": {
      top: "#BD5964",
      bottom: "#963D4A"
    },
    Strawberry: {
      top: "#F3A8B8",
      bottom: "#E98299"
    }
  };

  // Frosting colours
  const frostingColours = {
    Buttercream: "#FFF1D6",
    "Chocolate Ganache": "#4D2B25",
    "Whipped Cream": "#FFFFFF"
  };

  // Get selected radio option
  function getSelectedValue(name) {
    const selected = cakeForm.querySelector(
      `input[name="${name}"]:checked`
    );

    return selected ? selected.value : "";
  }

  // Get selected decorations
  function getSelectedDecorations() {
    return Array.from(
      cakeForm.querySelectorAll('input[name="decoration"]:checked')
    ).map(input => input.value);
  }

  // Update selected card appearance
  function updateSelectedCards() {
    cakeForm.querySelectorAll(
      ".cake-choice, .cake-size-choice, .frosting-choice"
    ).forEach(card => {
      const input = card.querySelector("input");

      card.classList.toggle(
        "selected",
        input.checked
      );
    });
  }

  // Update cake size
  function updateCakeSize(size) {
    const sizeSettings = {
      "0.5": {
        topWidth: "165px",
        bottomWidth: "220px",
        topHeight: "75px",
        bottomHeight: "80px"
      },
      "1": {
        topWidth: "190px",
        bottomWidth: "250px",
        topHeight: "90px",
        bottomHeight: "95px"
      },
      "2": {
        topWidth: "215px",
        bottomWidth: "280px",
        topHeight: "100px",
        bottomHeight: "110px"
      }
    };

    const settings = sizeSettings[size];

    cakeTopLayer.style.width = settings.topWidth;
    cakeBottomLayer.style.width = settings.bottomWidth;

    cakeTopLayer.style.height = settings.topHeight;
    cakeBottomLayer.style.height = settings.bottomHeight;

    cakeIllustration.style.width = settings.bottomWidth;
  }

  // Update cake decorations
  function updateDecorations(decorations) {
    const decorationIcons = {
      Sprinkles: "🌈",
      Strawberries: "🍓",
      Cherries: "🍒"
    };

    if (decorations.length === 0) {
      cakeDecoration.innerHTML = "<span>♡</span>";
      return;
    }

    cakeDecoration.innerHTML = decorations
      .map(decoration => `
        <span title="${decoration}">
          ${decorationIcons[decoration]}
        </span>
      `)
      .join("");
  }

  // Calculate price
  function calculatePrice() {
    const flavour = getSelectedValue("flavour");
    const size = getSelectedValue("size");
    const frosting = getSelectedValue("frosting");
    const decorations = getSelectedDecorations();

    let price = basePrices[flavour];

    price *= sizeMultipliers[size];
    price += frostingPrices[frosting];

    decorations.forEach(decoration => {
      price += decorationPrices[decoration];
    });

    return Math.round(price);
  }

  // Update the complete cake preview
  function updateCakePreview() {
    const flavour = getSelectedValue("flavour");
    const size = getSelectedValue("size");
    const frosting = getSelectedValue("frosting");
    const decorations = getSelectedDecorations();

    const colours = flavourColours[flavour];

    cakeTopLayer.style.backgroundColor = colours.top;
    cakeBottomLayer.style.backgroundColor = colours.bottom;

    cakeTopLayer.querySelector(".cake-frosting-drip")
      .style.backgroundColor = frostingColours[frosting];

    cakeTopper.textContent = decorations.includes("Cherries")
      ? "🍒"
      : "♡";

    updateCakeSize(size);
    updateDecorations(decorations);
    updateSelectedCards();

    const message = cakeMessage.value.trim();

    previewMessage.textContent = message || "Made with love ♡";

    messageCharacterCount.textContent = cakeMessage.value.length;

    cakePrice.textContent = `₹${calculatePrice()}`;
  }

  // Listen for all option changes
  cakeForm.addEventListener("change", event => {
    if (
      event.target.matches(
        'input[name="flavour"], input[name="size"], input[name="frosting"], input[name="decoration"]'
      )
    ) {
      updateCakePreview();
    }
  });

  // Listen to personalised message
  cakeMessage.addEventListener("input", updateCakePreview);

  // ADD CUSTOM CAKE TO BAG
  cakeForm.addEventListener("submit", event => {
    event.preventDefault();

    const flavour = getSelectedValue("flavour");
    const size = getSelectedValue("size");
    const frosting = getSelectedValue("frosting");
    const decorations = getSelectedDecorations();
    const message = cakeMessage.value.trim();

    const price = calculatePrice();

    // Create a unique ID for this custom cake
    const customId = "custom-" + Date.now();

    // Create custom cake product
    const customCake = {
      id: customId,
      quantity: 1,

      product: {
        id: customId,
        name: `Custom ${flavour} Cake`,
        category: "Custom Cake",
        price: price,
        emoji: "🎂",
        theme: flavour.toLowerCase().replace(/\s+/g, "-")
      },

      customDetails: {
        flavour: flavour,
        size: `${size} kg`,
        frosting: frosting,
        decorations: decorations,
        message: message
      }
    };

    // Add custom cake to the existing cart
    if (!Array.isArray(window.cart)) {
      showToast("Something went wrong. Please refresh and try again.");
      return;
    }

    window.cart.push(customCake);

    // Save updated cart
    saveData();
    updateCounters();

    showToast("Your custom cake has been added to your bag! 🎂");

    // Navigate to bag after showing toast
    setTimeout(() => {
      window.location.href = "cart.html";
    }, 700);
  });

  // Initial preview
  updateCakePreview();

});
