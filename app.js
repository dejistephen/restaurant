const restaurants = [
  {
    id: 1,
    name: "Sizzle Kitchen",
    eta: "18 mins",
    rating: "4.9",
    tags: ["Burgers", "American"],
    detail: "Signature smash burgers and hand-cut fries.",
    accent: "🔥",
  },
  {
    id: 2,
    name: "Garden Table",
    eta: "22 mins",
    rating: "4.8",
    tags: ["Healthy", "Salads"],
    detail: "Bright bowls, wraps, and seasonal sides.",
    accent: "🥗",
  },
  {
    id: 3,
    name: "Pasta & Co.",
    eta: "25 mins",
    rating: "4.9",
    tags: ["Italian", "Comfort"],
    detail: "Pasta classics with rich sauces and garlic bread.",
    accent: "🍝",
  },
];

const menuItems = [
  {
    id: 1,
    restaurantId: 1,
    name: "Smoky Smash",
    description: "Double cheeseburger with caramelized onions and house sauce.",
    price: 13.5,
    emoji: "🍔",
  },
  {
    id: 2,
    restaurantId: 1,
    name: "Crispy Chicken Bites",
    description: "Golden crispy tenders with spicy ranch and fries.",
    price: 11.75,
    emoji: "🍟",
  },
  {
    id: 3,
    restaurantId: 2,
    name: "Harvest Bowl",
    description: "Grilled chicken, quinoa, roasted veg, and tahini drizzle.",
    price: 12.25,
    emoji: "🥣",
  },
  {
    id: 4,
    restaurantId: 2,
    name: "Citrus Wrap",
    description: "Mediterranean wrap with herbed hummus and crunchy slaw.",
    price: 10.5,
    emoji: "🌯",
  },
  {
    id: 5,
    restaurantId: 3,
    name: "Truffle Tagliatelle",
    description: "Creamy mushroom pasta finished with parmesan.",
    price: 15.0,
    emoji: "🍝",
  },
  {
    id: 6,
    restaurantId: 3,
    name: "Garlic Bread Duo",
    description: "Warm focaccia slices with marinara and whipped butter.",
    price: 8.5,
    emoji: "🧄",
  },
];

const state = {
  cart: JSON.parse(localStorage.getItem("quickbite-cart") || "[]"),
  user: JSON.parse(localStorage.getItem("quickbite-user") || "null"),
  activeRestaurantId: 1,
  orderHistory: JSON.parse(localStorage.getItem("quickbite-orders") || "[]"),
  searchTerm: "",
};

const restaurantGrid = document.getElementById("restaurantGrid");
const restaurantSearch = document.getElementById("restaurantSearch");
const menuGrid = document.getElementById("menuGrid");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutForm = document.getElementById("checkoutForm");
const orderMessage = document.getElementById("orderMessage");
const orderHistoryList = document.getElementById("orderHistoryList");
const activeRestaurantName = document.getElementById("activeRestaurantName");
const activeRestaurantDetail = document.getElementById("activeRestaurantDetail");
const userGreeting = document.getElementById("userGreeting");
const userBadge = document.getElementById("userBadge");
const userSummary = document.getElementById("userSummary");
const authButton = document.getElementById("authButton");
const authModal = document.getElementById("authModal");
const closeAuthModal = document.getElementById("closeAuthModal");
const authForm = document.getElementById("authForm");

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function saveCart() {
  localStorage.setItem("quickbite-cart", JSON.stringify(state.cart));
}

function saveUser() {
  localStorage.setItem("quickbite-user", JSON.stringify(state.user));
}

function saveOrders() {
  localStorage.setItem("quickbite-orders", JSON.stringify(state.orderHistory));
}

function getActiveRestaurant() {
  return restaurants.find((restaurant) => restaurant.id === state.activeRestaurantId);
}

function getFilteredRestaurants() {
  const term = state.searchTerm.trim().toLowerCase();
  if (!term) return restaurants;
  return restaurants.filter((restaurant) => {
    const haystack = `${restaurant.name} ${restaurant.tags.join(" ")} ${restaurant.detail}`.toLowerCase();
    return haystack.includes(term);
  });
}

function renderRestaurants() {
  const visibleRestaurants = getFilteredRestaurants();
  restaurantGrid.innerHTML = visibleRestaurants
    .map((restaurant) => `
      <article class="restaurant-card ${restaurant.id === state.activeRestaurantId ? "active" : ""}" data-restaurant="${restaurant.id}">
        <div class="restaurant-meta">
          <h4>${restaurant.accent} ${restaurant.name}</h4>
          <span class="badge">★ ${restaurant.rating}</span>
        </div>
        <p class="card-copy">${restaurant.detail}</p>
        <div class="restaurant-meta">
          <span>${restaurant.tags.join(" • ")}</span>
          <strong>${restaurant.eta}</strong>
        </div>
        <button class="secondary-btn" type="button">View menu</button>
      </article>
    `)
    .join("");
}

function renderMenu() {
  const restaurant = getActiveRestaurant();
  activeRestaurantName.textContent = restaurant ? restaurant.name : "Popular tonight";
  activeRestaurantDetail.textContent = restaurant ? restaurant.detail : "Fresh picks from your selected kitchen.";

  const items = menuItems.filter((item) => item.restaurantId === state.activeRestaurantId);
  menuGrid.innerHTML = items
    .map(
      (item) => `
        <article class="menu-card">
          <div class="menu-meta">
            <h4>${item.emoji} ${item.name}</h4>
            <strong>${formatCurrency(item.price)}</strong>
          </div>
          <p>${item.description}</p>
          <button class="primary-btn" data-add="${item.id}" type="button">Add to cart</button>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  if (state.cart.length === 0) {
    cartItems.innerHTML = "<p class='empty-state'>Your cart is empty. Pick a favorite dish to get started.</p>";
    cartCount.textContent = "0 items";
    cartTotal.textContent = formatCurrency(0);
    return;
  }

  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = `${state.cart.reduce((sum, item) => sum + item.quantity, 0)} items`;
  cartTotal.textContent = formatCurrency(total);

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <small>${formatCurrency(item.price)} each</small>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" data-quantity="dec" data-id="${item.id}" type="button">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-quantity="inc" data-id="${item.id}" type="button">+</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderOrderHistory() {
  if (state.orderHistory.length === 0) {
    orderHistoryList.innerHTML = "<p class='empty-state'>No orders yet. Your latest deliveries will appear here.</p>";
    return;
  }

  orderHistoryList.innerHTML = state.orderHistory
    .slice(0, 3)
    .map(
      (order) => `
        <div class="history-item">
          <div>
            <strong>${order.restaurantName}</strong>
            <p>${order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p>
          </div>
          <span class="badge">${formatCurrency(order.total)}</span>
        </div>
      `
    )
    .join("");
}

function renderAuthState() {
  if (state.user) {
    authButton.textContent = "Account";
    userGreeting.textContent = `Welcome back, ${state.user.name.split(" ")[0]}`;
    userBadge.textContent = "Signed in";
    userSummary.textContent = `${state.user.email} • ${state.user.address}`;
  } else {
    authButton.textContent = "Sign in";
    userGreeting.textContent = "Welcome, guest";
    userBadge.textContent = "Guest";
    userSummary.textContent = "Sign in to save your address, favorite restaurants, and past orders.";
  }
}

function openAuthModal() {
  authModal.classList.remove("hidden");
  authModal.setAttribute("aria-hidden", "false");
}

function closeAuthModalHandler() {
  authModal.classList.add("hidden");
  authModal.setAttribute("aria-hidden", "true");
}

function addToCart(id) {
  const item = menuItems.find((entry) => entry.id === Number(id));
  const existing = state.cart.find((entry) => entry.id === Number(id));

  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...item, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function updateCartQuantity(id, delta) {
  const existing = state.cart.find((entry) => entry.id === Number(id));
  if (!existing) return;

  existing.quantity += delta;
  if (existing.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.id !== Number(id));
  }

  saveCart();
  renderCart();
}

restaurantGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-restaurant]");
  if (!card) return;
  state.activeRestaurantId = Number(card.dataset.restaurant);
  renderRestaurants();
  renderMenu();
});

restaurantSearch.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderRestaurants();
});

menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) {
    addToCart(button.dataset.add);
  }
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  updateCartQuantity(button.dataset.id, button.dataset.quantity === "inc" ? 1 : -1);
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(checkoutForm);
  const name = formData.get("name")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const address = formData.get("address")?.toString().trim();

  if (state.cart.length === 0) {
    orderMessage.textContent = "Add a meal to your cart before checkout.";
    return;
  }

  const restaurant = getActiveRestaurant();
  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    id: Date.now(),
    restaurantName: restaurant?.name || "QuickBite",
    items: state.cart.map((item) => ({ name: item.name, quantity: item.quantity })),
    total,
    customerName: name || state.user?.name || "Guest",
    phone: phone || "",
    address: address || state.user?.address || "",
    createdAt: new Date().toLocaleString(),
  };

  state.orderHistory.unshift(order);
  state.cart = [];
  saveCart();
  saveOrders();
  renderCart();
  renderOrderHistory();
  orderMessage.textContent = `Thanks, ${name || state.user?.name || "friend"}! Your order is confirmed.`;
  checkoutForm.reset();
});

authButton.addEventListener("click", openAuthModal);
closeAuthModal.addEventListener("click", closeAuthModalHandler);
authModal.addEventListener("click", (event) => {
  if (event.target === authModal) {
    closeAuthModalHandler();
  }
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(authForm);
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString().trim();

  if (!email || !password) return;

  state.user = {
    name: email.split("@")[0].replace(/[._-]/g, " "),
    email,
    address: "123 Market Street",
  };
  saveUser();
  renderAuthState();
  closeAuthModalHandler();
  authForm.reset();
});

renderRestaurants();
renderMenu();
renderCart();
renderOrderHistory();
renderAuthState();
