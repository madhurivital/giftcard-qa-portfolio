const CATALOG = [
  { id: "gc-coffee", name: "Morning Brew eGift", category: "Dining", price: 25 },
  { id: "gc-flight", name: "SkyMiles Voucher", category: "Travel", price: 100 },
  { id: "gc-market", name: "Urban Market Card", category: "Retail", price: 50 },
  { id: "gc-cinema", name: "Cinema Pass Card", category: "Entertainment", price: 30 },
  { id: "gc-bistro", name: "Bistro Table eCard", category: "Dining", price: 75 },
  { id: "gc-hotel", name: "Weekend Stay Credit", category: "Travel", price: 150 }
];

const STORAGE_KEYS = {
  cart: "qa_giftcard_cart_v1",
  orders: "qa_giftcard_orders_v1"
};

let state = {
  cart: loadJson(STORAGE_KEYS.cart, []),
  orders: loadJson(STORAGE_KEYS.orders, []),
  promoCode: "",
  discountRate: 0
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
}

function formatMoney(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function getSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCatalog() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const category = document.getElementById("category-filter").value;
  const grid = document.getElementById("catalog-grid");
  const empty = document.getElementById("empty-catalog");

  const filtered = CATALOG.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || item.category === category;
    return matchesQuery && matchesCategory;
  });

  grid.innerHTML = "";
  empty.classList.toggle("hidden", filtered.length > 0);

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.testid = `card-${item.id}`;
    card.innerHTML = `
      <div>
        <span class="badge">${item.category}</span>
        <h3>${item.name}</h3>
        <div class="price">${formatMoney(item.price)}</div>
      </div>
      <button type="button" class="primary-btn" data-add-id="${item.id}" data-testid="add-${item.id}">
        Add to Cart
      </button>
    `;
    grid.appendChild(card);
  });
}

function renderCart() {
  const itemsEl = document.getElementById("cart-items");
  const emptyEl = document.getElementById("empty-cart");
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);

  document.getElementById("cart-count").textContent = String(totalQty);
  itemsEl.innerHTML = "";
  emptyEl.classList.toggle("hidden", state.cart.length > 0);

  state.cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.dataset.testid = `cart-item-${item.id}`;
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <div class="subtitle">${formatMoney(item.price)} each</div>
      </div>
      <div class="qty-controls">
        <input
          type="number"
          min="0"
          max="20"
          value="${item.qty}"
          data-qty-id="${item.id}"
          data-testid="qty-${item.id}"
        />
        <button type="button" data-remove-id="${item.id}" data-testid="remove-${item.id}">Remove</button>
      </div>
    `;
    itemsEl.appendChild(row);
  });

  const subtotal = getSubtotal();
  if (subtotal === 0) {
    state.promoCode = "";
    state.discountRate = 0;
  }
  const discount = subtotal * state.discountRate;
  const total = Math.max(0, subtotal - discount);

  document.getElementById("cart-subtotal").textContent = formatMoney(subtotal);
  document.getElementById("cart-discount").textContent = `-${formatMoney(discount)}`;
  document.getElementById("cart-total").textContent = formatMoney(total);
}

function renderOrders() {
  const list = document.getElementById("orders-list");
  const empty = document.getElementById("empty-orders");
  document.getElementById("order-count").textContent = String(state.orders.length);

  list.innerHTML = "";
  empty.classList.toggle("hidden", state.orders.length > 0);

  state.orders.forEach((order) => {
    const div = document.createElement("article");
    div.className = "order-card";
    div.dataset.testid = `order-${order.id}`;
    div.innerHTML = `
      <div class="row">
        <strong>Order ${order.id}</strong>
        <span class="badge">${order.status}</span>
      </div>
      <p class="subtitle">${order.email} • ${order.date}</p>
      <p>Items: ${order.itemsSummary}</p>
      <strong>Total Paid: ${formatMoney(order.total)}</strong>
    `;
    list.appendChild(div);
  });
}

function setFeedback(id, message, type) {
  const el = document.getElementById(id);
  el.textContent = message;
  el.className = `feedback ${type}`;
}

function switchTab(tab) {
  const isCatalog = tab === "catalog";
  document.getElementById("catalog-view").classList.toggle("hidden", !isCatalog);
  document.getElementById("orders-view").classList.toggle("hidden", isCatalog);
  document.querySelector('[data-tab="catalog"]').classList.toggle("active", isCatalog);
  document.querySelector('[data-tab="orders"]').classList.toggle("active", !isCatalog);
}

document.addEventListener("DOMContentLoaded", () => {
  renderCatalog();
  renderCart();
  renderOrders();

  document.getElementById("search-input").addEventListener("input", renderCatalog);
  document.getElementById("category-filter").addEventListener("change", renderCatalog);

  document.getElementById("catalog-grid").addEventListener("click", (e) => {
    const id = e.target.dataset.addId;
    if (!id) return;
    const product = CATALOG.find((c) => c.id === id);
    const existing = state.cart.find((c) => c.id === id);
    if (existing) {
      existing.qty = Math.min(20, existing.qty + 1);
    } else {
      state.cart.push({ ...product, qty: 1 });
    }
    saveState();
    renderCart();
    document.getElementById("cart-drawer").classList.remove("hidden");
  });

  document.getElementById("cart-items").addEventListener("change", (e) => {
    const id = e.target.dataset.qtyId;
    if (!id) return;
    const qty = Number(e.target.value);
    if (Number.isNaN(qty) || qty <= 0) {
      state.cart = state.cart.filter((c) => c.id !== id);
    } else {
      const target = state.cart.find((c) => c.id === id);
      if (target) target.qty = Math.min(20, qty);
    }
    saveState();
    renderCart();
  });

  document.getElementById("cart-items").addEventListener("click", (e) => {
    const id = e.target.dataset.removeId;
    if (!id) return;
    state.cart = state.cart.filter((c) => c.id !== id);
    saveState();
    renderCart();
  });

  document.getElementById("apply-promo-btn").addEventListener("click", () => {
    const code = document.getElementById("promo-input").value.trim().toUpperCase();
    if (getSubtotal() === 0) {
      setFeedback("promo-message", "Add a gift card before applying a promo code.", "error");
      return;
    }
    if (code === "SAVE10") {
      if (state.promoCode === "SAVE10") {
        setFeedback("promo-message", "SAVE10 is already applied.", "success");
        return;
      }
      state.promoCode = "SAVE10";
      state.discountRate = 0.1;
      renderCart();
      setFeedback("promo-message", "Applied SAVE10 (10% off).", "success");
    } else if (code === "EXPIRED") {
      setFeedback("promo-message", "Promo code EXPIRED has passed its valid date.", "error");
    } else {
      setFeedback("promo-message", "Invalid promo code.", "error");
    }
  });

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("buyer-email").value.trim();
    const outcome = document.getElementById("outcome-select").value;

    if (state.cart.length === 0) {
      setFeedback("checkout-feedback", "Cart is empty.", "error");
      return;
    }
    if (!email || !email.includes("@")) {
      setFeedback("checkout-feedback", "Please enter a valid email address.", "error");
      return;
    }

    if (outcome === "declined") {
      setFeedback("checkout-feedback", "Payment declined: insufficient funds. Cart preserved.", "error");
      return;
    }
    if (outcome === "timeout") {
      setFeedback("checkout-feedback", "Gateway timeout: please retry checkout.", "error");
      return;
    }

    const subtotal = getSubtotal();
    const total = Math.max(0, subtotal - subtotal * state.discountRate);
    const order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      email,
      date: new Date().toLocaleString(),
      status: "Approved",
      itemsSummary: state.cart.map((i) => `${i.name} x${i.qty}`).join(", "),
      total
    };

    state.orders.unshift(order);
    state.cart = [];
    state.promoCode = "";
    state.discountRate = 0;
    document.getElementById("promo-input").value = "";
    setFeedback("promo-message", "", "success");
    saveState();
    renderCart();
    renderOrders();
    setFeedback("checkout-feedback", `Order ${order.id} approved!`, "success");
  });

  document.getElementById("open-cart-btn").addEventListener("click", () => {
    document.getElementById("cart-drawer").classList.remove("hidden");
  });
  document.getElementById("close-cart-btn").addEventListener("click", () => {
    document.getElementById("cart-drawer").classList.add("hidden");
  });
  document.querySelector('[data-tab="catalog"]').addEventListener("click", () => switchTab("catalog"));
  document.querySelector('[data-tab="orders"]').addEventListener("click", () => switchTab("orders"));

  document.getElementById("clear-history-btn").addEventListener("click", () => {
    state.orders = [];
    saveState();
    renderOrders();
  });
});
