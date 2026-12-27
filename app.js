const KEYS = {
  users: "lawlel_users",
  products: "lawlel_products",
  balances: "lawlel_inventory_balances",
  movements: "lawlel_movements",
  sales: "lawlel_sales",
  closures: "lawlel_cash_closures"
};

const USERS_SCHEMA_VERSION = "v2_desire_cinthia";
const BALANCES_SCHEMA_VERSION = "v4_three_inventories";
const ADMIN_PASS = "@Zamc3319";
const ADMIN_AUTH_KEY = "lawlel_admin_unlocked";
const INSTAGRAM_URL = "https://instagram.com/LAWLEL_925";

const DENOMINATIONS = [
  { value: 500, label: "$500", kind: "bill" },
  { value: 200, label: "$200", kind: "bill" },
  { value: 100, label: "$100", kind: "bill" },
  { value: 50, label: "$50", kind: "bill" },
  { value: 20, label: "$20", kind: "bill" },
  { value: 10, label: "$10", kind: "coin" },
  { value: 5, label: "$5", kind: "coin" },
  { value: 2, label: "$2", kind: "coin" },
  { value: 1, label: "$1", kind: "coin" },
  { value: 0.5, label: "$0.50", kind: "coin" }
];

const seedUsers = [
  { user_id: "u_seller_1", name: "Desire", role: "seller_full", commission_rate: 0.2, active: true },
  { user_id: "u_seller_2", name: "Cinthia", role: "seller_part", commission_rate: 0.2, active: true },
  { user_id: "u_admin", name: "Admin LAWLEL", role: "admin", commission_rate: 0, active: true },
  { user_id: "u_cashier", name: "Caja Principal", role: "cashier", commission_rate: 0, active: true }
];

const seedProducts = [
  { sku: "LAW-CAD-001", name: "Cadena Fígaro", category: "cadena", purity: ".925", weight_g: 12.5, cost_mxn: 400, markup: 2.25, price_mxn: 900, active: true },
  { sku: "LAW-ESC-001", name: "Esclava Tejida", category: "esclava", purity: ".925", weight_g: 16.0, cost_mxn: 520, markup: 2.25, price_mxn: 1170, active: true },
  { sku: "LAW-ANI-001", name: "Anillo Solitario", category: "anillo", purity: ".925", weight_g: 4.2, cost_mxn: 160, markup: 2.25, price_mxn: 360, active: true },
  { sku: "LAW-BRO-001", name: "Broquel Minimal", category: "broquel", purity: ".925", weight_g: 1.8, cost_mxn: 90, markup: 2.25, price_mxn: 202.5, active: true },
  { sku: "LAW-DIJ-001", name: "Dije Monograma", category: "dije", purity: ".925", weight_g: 3.1, cost_mxn: 130, markup: 2.25, price_mxn: 292.5, active: true }
];

function seedBalances(prods) {
  const list = [];
  prods.forEach((p, i) => {
    list.push({
      balance_id: `bal_vault_${i}`,
      location_type: "vault",
      location_id: "admin",
      sku: p.sku,
      qty_assigned: 30,
      qty_sold: 0,
      qty_reserved: 0,
      updated_at: new Date().toISOString()
    });
    list.push({
      balance_id: `bal_s1_${i}`,
      location_type: "user_route",
      location_id: "u_seller_1",
      sku: p.sku,
      qty_assigned: 3,
      qty_sold: 0,
      qty_reserved: 0,
      updated_at: new Date().toISOString()
    });
    list.push({
      balance_id: `bal_s2_${i}`,
      location_type: "user_route",
      location_id: "u_seller_2",
      sku: p.sku,
      qty_assigned: 2,
      qty_sold: 0,
      qty_reserved: 0,
      updated_at: new Date().toISOString()
    });
    list.push({
      balance_id: `bal_branch_${i}`,
      location_type: "branch",
      location_id: "main_branch",
      sku: p.sku,
      qty_assigned: 5,
      qty_sold: 0,
      qty_reserved: 0,
      updated_at: new Date().toISOString()
    });
  });
  return list;
}

const loadOrSeed = (key, fallback) => {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(key, JSON.stringify(fallback));
  return structuredClone(fallback);
};

let users = loadOrSeed(KEYS.users, seedUsers);
let products = loadOrSeed(KEYS.products, seedProducts);
let balances = loadOrSeed(KEYS.balances, seedBalances(seedProducts));
let movements = loadOrSeed(KEYS.movements, []);
let sales = loadOrSeed(KEYS.sales, []);
let closures = loadOrSeed(KEYS.closures, []);

function syncSchemas() {
  if (localStorage.getItem("lawlel_users_version") !== USERS_SCHEMA_VERSION) {
    users = structuredClone(seedUsers);
    localStorage.setItem(KEYS.users, JSON.stringify(users));
    localStorage.setItem("lawlel_users_version", USERS_SCHEMA_VERSION);
  }
  if (localStorage.getItem("lawlel_balances_version") !== BALANCES_SCHEMA_VERSION) {
    balances = seedBalances(products);
    localStorage.setItem(KEYS.balances, JSON.stringify(balances));
    localStorage.setItem("lawlel_balances_version", BALANCES_SCHEMA_VERSION);
  }
}

syncSchemas();

let activeUser = users.find((u) => u.user_id === "u_seller_1") || users[0];
let cart = [];
let paymentMethod = "cash";

const el = (id) => document.getElementById(id);
const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;

function persistAll() {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  localStorage.setItem(KEYS.balances, JSON.stringify(balances));
  localStorage.setItem(KEYS.movements, JSON.stringify(movements));
  localStorage.setItem(KEYS.sales, JSON.stringify(sales));
  localStorage.setItem(KEYS.closures, JSON.stringify(closures));
}

function isAdminUnlocked() {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === "1";
}

function isAdmin() {
  return activeUser.role === "admin" && isAdminUnlocked();
}

function isSeller() {
  return activeUser.role === "seller_full" || activeUser.role === "seller_part";
}

function getLocationForUser(user = activeUser) {
  if (user.role === "admin") return { location_type: "vault", location_id: "admin" };
  if (user.role === "cashier") return { location_type: "branch", location_id: "main_branch" };
  return { location_type: "user_route", location_id: user.user_id };
}

function getBalance(sku, locType, locId) {
  return balances.find((b) => b.sku === sku && b.location_type === locType && b.location_id === locId);
}

function ensureBalance(sku, locType, locId) {
  let bal = getBalance(sku, locType, locId);
  if (!bal) {
    bal = {
      balance_id: `bal_${locType}_${locId}_${sku}`,
      location_type: locType,
      location_id: locId,
      sku,
      qty_assigned: 0,
      qty_sold: 0,
      qty_reserved: 0,
      updated_at: new Date().toISOString()
    };
    balances.push(bal);
  }
  return bal;
}

function availableQtyForLoc(sku, locType, locId) {
  const b = getBalance(sku, locType, locId);
  return b ? Math.max(0, b.qty_assigned - b.qty_sold - b.qty_reserved) : 0;
}

function availableQty(sku) {
  const { location_type, location_id } = getLocationForUser();
  return availableQtyForLoc(sku, location_type, location_id);
}

function logMovement({ type, from_loc, to_loc, sku, qty, unit_price_mxn = 0, payment_method = null, reference_folio = null, notes = "" }) {
  movements.push({
    movement_id: `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    type,
    from_loc,
    to_loc,
    sku,
    qty,
    unit_price_mxn,
    payment_method,
    reference_folio,
    actor_user_id: activeUser.user_id,
    approved_by: isAdmin() ? activeUser.user_id : null,
    notes
  });
}

// --- ADMIN: AÑADIR O QUITAR PIEZAS DE LOS 3 INVENTARIOS ---
function adjustSellerBag({ sku, targetUserId, qty, action = "add" }) {
  if (!isAdmin()) return alert("Solo Admin LAWLEL puede modificar inventarios.");
  const amount = parseInt(qty, 10);
  if (!amount || amount <= 0) return alert("Cantidad inválida.");

  const targetUser = users.find((u) => u.user_id === targetUserId);
  if (!targetUser) return alert("Inventario destino no válido.");

  const { location_type: targetType, location_id: targetId } = getLocationForUser(targetUser);
  const vaultBal = ensureBalance(sku, "vault", "admin");
  const targetBal = ensureBalance(sku, targetType, targetId);
  const targetAvail = Math.max(0, targetBal.qty_assigned - targetBal.qty_sold - targetBal.qty_reserved);

  if (action === "add") {
    const vaultAvail = Math.max(0, vaultBal.qty_assigned - vaultBal.qty_sold - vaultBal.qty_reserved);
    if (vaultAvail < amount) return alert("Stock insuficiente en bóveda.");
    vaultBal.qty_assigned -= amount;
    targetBal.qty_assigned += amount;
    logMovement({
      type: "assign",
      from_loc: "vault:admin",
      to_loc: `${targetType}:${targetId}`,
      sku,
      qty: amount,
      notes: `Admin añadió piezas a ${targetUser.name}`
    });
  } else {
    if (targetAvail < amount) return alert(`${targetUser.name} no tiene suficientes piezas disponibles para quitar.`);
    targetBal.qty_assigned -= amount;
    vaultBal.qty_assigned += amount;
    logMovement({
      type: "return",
      from_loc: `${targetType}:${targetId}`,
      to_loc: "vault:admin",
      sku,
      qty: amount,
      notes: `Admin retiró piezas de ${targetUser.name}`
    });
  }

  vaultBal.updated_at = new Date().toISOString();
  targetBal.updated_at = new Date().toISOString();
  persistAll();
  renderAll();
}

// --- DESGLOSE DINÁMICO DE BILLETES Y MONEDAS ---
function calcCashBreakdown(amount) {
  let remaining = Math.round(Math.max(0, Number(amount || 0)) * 100);
  const bills = [];
  const coins = [];

  for (const d of DENOMINATIONS) {
    const unitCents = Math.round(d.value * 100);
    const count = Math.floor(remaining / unitCents);
    remaining -= count * unitCents;
    if (count > 0) {
      const item = { label: d.label, value: d.value, count };
      if (d.kind === "bill") bills.push(item);
      else coins.push(item);
    }
  }
  return { bills, coins };
}

function formatBreakdownText(breakdown) {
  const parts = [];
  if (breakdown.bills.length) parts.push("Billetes: " + breakdown.bills.map((b) => `${b.count} de ${b.label}`).join(", "));
  if (breakdown.coins.length) parts.push("Monedas: " + breakdown.coins.map((c) => `${c.count} de ${c.label}`).join(", "));
  return parts.length ? parts.join(" • ") : "Sin efectivo";
}

function renderDenomChips(containerId, breakdown) {
  const box = el(containerId);
  if (!box) return;
  const all = [...breakdown.bills, ...breakdown.coins];
  if (!all.length) {
    box.innerHTML = `<div class="denom-chip"><span>Sin desglose</span><strong>$0.00</strong></div>`;
    return;
  }
  box.innerHTML = all
    .map((d) => `<div class="denom-chip"><span>${d.label}</span><strong>${d.count} ${d.value >= 20 ? "bil." : "mon."}</strong></div>`)
    .join("");
}

function buildDenomInputs() {
  const wrap = el("denom-inputs");
  if (!wrap) return;
  wrap.innerHTML = DENOMINATIONS.map(
    (d) => `
      <div class="denom-input-item">
        <label for="denom-${d.value}">${d.label} (${d.value >= 20 ? "bil" : "mon"})</label>
        <input type="number" class="denom-qty" data-value="${d.value}" id="denom-${d.value}" min="0" step="1" placeholder="0" />
      </div>
    `
  ).join("");

  wrap.querySelectorAll(".denom-qty").forEach((input) => {
    input.addEventListener("input", () => {
      let sum = 0;
      wrap.querySelectorAll(".denom-qty").forEach((inp) => {
        const v = parseFloat(inp.dataset.value) || 0;
        const q = parseInt(inp.value, 10) || 0;
        sum += v * Math.max(0, q);
      });
      if (el("counted-breakdown-total")) el("counted-breakdown-total").textContent = fmt(sum);
      if (el("cash-counted")) el("cash-counted").value = sum.toFixed(2);
    });
  });
}

// --- ROLES Y CONTRASEÑA ADMIN ---
function renderRoleSelector() {
  const select = el("role-selector");
  if (!select) return;
  select.innerHTML = users
    .filter((u) => u.active)
    .map((u) => `<option value="${u.user_id}">${u.name}</option>`)
    .join("");
  select.value = activeUser.user_id;
}

el("role-selector")?.addEventListener("change", (e) => {
  const target = users.find((u) => u.user_id === e.target.value);
  if (!target) return;

  if (target.role === "admin") {
    if (!isAdminUnlocked()) {
      const pass = prompt("Ingresa la contraseña de Admin:");
      if (pass !== ADMIN_PASS) {
        alert("Contraseña incorrecta.");
        e.target.value = activeUser.user_id;
        return;
      }
      sessionStorage.setItem(ADMIN_AUTH_KEY, "1");
    }
  } else {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
  }

  activeUser = target;
  cart = [];
  renderAll();
});

el("lock-admin-btn")?.addEventListener("click", () => {
  sessionStorage.removeItem(ADMIN_AUTH_KEY);
  activeUser = users.find((u) => u.user_id === "u_seller_1") || users[0];
  cart = [];
  renderRoleSelector();
  renderAll();
});

function applyRolePermissions() {
  const lockBtn = el("lock-admin-btn");
  const vaultPanel = el("admin-vault-panel");
  const allInvPanel = el("admin-all-inventories-panel");
  const closuresAdminPanel = el("admin-closures-panel");
  const commissionBox = el("seller-commission-box");
  const catalogForm = el("add-product-form");
  const tabCatalogBtn = document.querySelector('[data-tab="catalog"]');

  if (lockBtn) lockBtn.classList.toggle("hidden", !isAdmin());
  if (vaultPanel) vaultPanel.classList.toggle("hidden", !isAdmin());
  if (allInvPanel) allInvPanel.classList.toggle("hidden", !isAdmin());
  if (closuresAdminPanel) closuresAdminPanel.classList.toggle("hidden", !isAdmin());
  if (commissionBox) commissionBox.classList.toggle("hidden", !isSeller());
  if (catalogForm) catalogForm.classList.toggle("hidden", !isAdmin());
  if (tabCatalogBtn) tabCatalogBtn.classList.toggle("hidden", activeUser.role === "cashier");

  const activeTab = document.querySelector(".tab-content.active");
  if (activeTab && activeTab.id === "tab-catalog" && !isAdmin()) switchTab("pos");
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-content").forEach((c) => c.classList.toggle("active", c.id === `tab-${tabName}`));
  renderAll();
}

document.querySelectorAll(".tab-btn").forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));

// --- MÉTODOS DE PAGO Y CAMBIO ---
document.querySelectorAll(".pay-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".pay-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    paymentMethod = btn.dataset.method || "cash";
    el("cash-section")?.classList.toggle("hidden", paymentMethod !== "cash");
    el("card-fee-section")?.classList.toggle("hidden", paymentMethod !== "card");
    updateTotalsAndChange();
  });
});

function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + item.price_mxn * item.qty, 0);
}

function getCartTotal() {
  const fee = paymentMethod === "card" ? parseFloat(el("card-fee")?.value || 0) || 0 : 0;
  return getCartSubtotal() + fee;
}

function updateTotalsAndChange() {
  const subtotal = getCartSubtotal();
  const total = getCartTotal();
  if (el("cart-total")) el("cart-total").textContent = fmt(total);

  if (el("estimated-commission")) {
    const rate = activeUser.commission_rate || 0;
    const est = paymentMethod === "layaway" ? 0 : subtotal * rate;
    el("estimated-commission").textContent = `${fmt(est)} (${Math.round(rate * 100)}%)`;
  }

  const receivedInput = el("amount-received");
  const changeOut = el("change-output");
  const breakdownBox = el("change-breakdown");
  const warn = el("cash-warning");
  if (!receivedInput || !changeOut) return;

  const received = parseFloat(receivedInput.value);
  if (paymentMethod !== "cash" || total === 0 || isNaN(received)) {
    changeOut.textContent = "$0.00";
    if (breakdownBox) breakdownBox.textContent = "";
    warn?.classList.add("hidden");
    return;
  }

  const diff = received - total;
  if (diff < 0) {
    changeOut.textContent = "$0.00";
    if (breakdownBox) breakdownBox.textContent = "";
    warn?.classList.remove("hidden");
  } else {
    changeOut.textContent = fmt(diff);
    warn?.classList.add("hidden");
    if (breakdownBox) {
      breakdownBox.textContent = diff > 0 ? "Entregar cambio -> " + formatBreakdownText(calcCashBreakdown(diff)) : "Pago exacto";
    }
  }
}

el("amount-received")?.addEventListener("input", updateTotalsAndChange);
el("card-fee")?.addEventListener("input", updateTotalsAndChange);

// --- RENDER CATÁLOGO Y CARRITO ---
function renderProducts() {
  const posGrid = el("pos-catalog");
  const invList = el("catalog-list");

  if (posGrid) {
    posGrid.innerHTML = "";
    products.filter((p) => p.active).forEach((p) => {
      const stock = availableQty(p.sku);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "product-tile";
      tile.disabled = stock <= 0;
      tile.innerHTML = `
        <div class="cat">${p.category} • ${p.purity} • ${stock > 0 ? `Stock: ${stock}` : "NO TIENE PIEZAS"}</div>
        <div class="name">${p.name}</div>
        <div class="price">${fmt(p.price_mxn)}</div>
      `;
      tile.addEventListener("click", () => addToCart(p));
      posGrid.appendChild(tile);
    });
  }

  if (invList) {
    invList.innerHTML = products
      .map(
        (p) => `
        <div class="list-item">
          <div>
            <strong>${p.sku} — ${p.name}</strong>
            <div style="font-size:0.78rem;color:#9b9ba5;">
              ${p.category} • ${p.weight_g}g • Costo ${fmt(p.cost_mxn)} • Markup ${p.markup}x • Venta ${fmt(p.price_mxn)}
            </div>
          </div>
          ${isAdmin() ? `<button class="btn-danger" data-sku="${p.sku}">${p.active ? "Desactivar" : "Activar"}</button>` : ""}
        </div>
      `
      )
      .join("");

    invList.querySelectorAll(".btn-danger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = products.find((x) => x.sku === btn.dataset.sku);
        if (prod) {
          prod.active = !prod.active;
          persistAll();
          renderAll();
        }
      });
    });
  }
}

function addToCart(product) {
  const maxStock = availableQty(product.sku);
  if (maxStock <= 0) return alert("No tiene piezas disponibles.");
  const existing = cart.find((c) => c.sku === product.sku);
  const nextQty = (existing?.qty || 0) + 1;
  if (nextQty > maxStock) return alert(`Solo tiene ${maxStock} pieza(s) disponibles de ${product.name}.`);
  if (existing) existing.qty = nextQty;
  else cart.push({ sku: product.sku, name: product.name, qty: 1, price_mxn: product.price_mxn });
  renderCart();
}

function renderCart() {
  const list = el("cart-items");
  if (!list) return;
  if (cart.length === 0) {
    list.innerHTML = `<p class="empty-msg">Agrega piezas para iniciar la venta.</p>`;
  } else {
    list.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <span>${fmt(item.price_mxn)} c/u (${item.sku})</span>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn minus" data-sku="${item.sku}">−</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn plus" data-sku="${item.sku}">+</button>
          </div>
        </div>
      `
      )
      .join("");

    list.querySelectorAll(".minus").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = cart.find((c) => c.sku === btn.dataset.sku);
        if (!item) return;
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter((c) => c.sku !== btn.dataset.sku);
        renderCart();
      });
    });
    list.querySelectorAll(".plus").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = products.find((p) => p.sku === btn.dataset.sku);
        if (prod) addToCart(prod);
      });
    });
  }
  updateTotalsAndChange();
}

el("clear-cart-btn")?.addEventListener("click", () => {
  cart = [];
  if (el("amount-received")) el("amount-received").value = "";
  if (el("card-fee")) el("card-fee").value = "";
  renderCart();
});

el("add-product-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!isAdmin()) return;

  const sku = (el("prod-sku")?.value || `LAW-${Date.now().toString().slice(-4)}`).trim().toUpperCase();
  const name = el("prod-name").value.trim();
  const category = el("prod-category").value;
  const weight_g = parseFloat(el("prod-weight")?.value || 0) || 0;
  const cost_mxn = parseFloat(el("prod-cost")?.value || 0) || 0;
  const markup = parseFloat(el("prod-markup")?.value || 2.25) || 2.25;
  const manualPrice = parseFloat(el("prod-price").value);
  const price_mxn = !isNaN(manualPrice) && manualPrice > 0 ? manualPrice : cost_mxn * markup;

  if (!name || price_mxn <= 0) return;

  products.push({ sku, name, category, purity: ".925", weight_g, cost_mxn, markup, price_mxn, active: true });
  ensureBalance(sku, "vault", "admin").qty_assigned += 5;
  persistAll();
  renderAll();
  e.target.reset();
});

// --- APARTADO VENDEDORES ---
function renderSellersSummary() {
  const list = el("sellers-summary-list");
  const grandBadge = el("sellers-grand-total");
  if (!list) return;

  const sellerUsers = users.filter((u) => u.role === "seller_full" || u.role === "seller_part");
  const stats = sellerUsers
    .map((u) => {
      const userSales = sales.filter((s) => s.seller_user_id === u.user_id && s.status !== "cancelled");
      const paidSales = userSales.filter((s) => s.status === "paid");
      const totalSold = paidSales.reduce((a, s) => a + s.subtotal_mxn, 0);
      const layawayTotal = userSales.filter((s) => s.status === "layaway").reduce((a, s) => a + s.subtotal_mxn, 0);
      const cashTotal = paidSales.filter((s) => s.payment_method === "cash").reduce((a, s) => a + s.subtotal_mxn, 0);
      const transferTotal = paidSales.filter((s) => s.payment_method === "transfer").reduce((a, s) => a + s.subtotal_mxn, 0);
      const commission = paidSales.reduce((a, s) => a + (s.commission_due_mxn || 0), 0);
      return { user: u, count: paidSales.length, totalSold, layawayTotal, cashTotal, transferTotal, commission };
    })
    .sort((a, b) => b.totalSold - a.totalSold);

  const grandTotal = stats.reduce((a, x) => a + x.totalSold, 0);
  if (grandBadge) grandBadge.textContent = fmt(grandTotal);

  list.innerHTML = stats
    .map(
      (st) => `
      <div class="list-item">
        <div>
          <strong>${st.user.name}</strong>
          <div style="font-size:0.8rem;color:#9b9ba5;">
            Tickets pagados: ${st.count} • Efectivo: ${fmt(st.cashTotal)} • Transf: ${fmt(st.transferTotal)} • Apartados: ${fmt(st.layawayTotal)}<br/>
            Comisión (20%): <span style="color:#38c172;font-weight:700;">${fmt(st.commission)}</span>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="color:#d4af37;font-weight:700;font-size:1.05rem;">${fmt(st.totalSold)}</div>
        </div>
      </div>
    `
    )
    .join("");
}

// --- CORTE Y 3 INVENTARIOS ---
function renderClosureTab() {
  const assignSkuSel = el("assign-sku");
  const assignUserSel = el("assign-user");
  if (assignSkuSel) {
    assignSkuSel.innerHTML = products
      .map((p) => `<option value="${p.sku}">${p.sku} — ${p.name} (Bóveda: ${availableQtyForLoc(p.sku, "vault", "admin")})</option>`)
      .join("");
  }
  if (assignUserSel) {
    assignUserSel.innerHTML = users
      .filter((u) => u.role === "seller_full" || u.role === "seller_part" || u.role === "cashier")
      .map((u) => `<option value="${u.user_id}">${u.name}</option>`)
      .join("");
  }

  const assignForm = el("assign-form");
  if (assignForm && !el("remove-bag-btn")) {
    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.id = "remove-bag-btn";
    rmBtn.className = "btn-outline";
    rmBtn.style.width = "100%";
    rmBtn.style.marginTop = "8px";
    rmBtn.textContent = "Quitar del Inventario (Regresar a Bóveda)";
    rmBtn.addEventListener("click", () => {
      adjustSellerBag({
        sku: el("assign-sku").value,
        targetUserId: el("assign-user").value,
        qty: el("assign-qty").value,
        action: "remove"
      });
    });
    assignForm.appendChild(rmBtn);
  }

  const allInvBox = el("admin-all-inventories");
  if (allInvBox && isAdmin()) {
    const targets = users.filter((u) => u.role === "seller_full" || u.role === "seller_part" || u.role === "cashier");
    allInvBox.innerHTML = targets
      .map((u) => {
        const { location_type, location_id } = getLocationForUser(u);
        const rows = products
          .filter((p) => p.active)
          .map((p) => {
            const avail = availableQtyForLoc(p.sku, location_type, location_id);
            return `<div class="denom-chip"><span>${p.name}</span><strong>${avail}</strong></div>`;
          })
          .join("");
        return `
          <div class="cash-box" style="margin-bottom:10px;">
            <strong style="display:block;margin-bottom:8px;color:var(--gold);">${u.name}</strong>
            <div class="denom-grid">${rows}</div>
          </div>
        `;
      })
      .join("");
  }

  const { location_type, location_id } = getLocationForUser();
  const bagList = el("bag-balances-list");
  if (bagList) {
    const rows = balances.filter((b) => b.location_type === location_type && b.location_id === location_id);
    bagList.innerHTML = rows.length
      ? rows
          .map((b) => {
            const p = products.find((x) => x.sku === b.sku);
            const avail = Math.max(0, b.qty_assigned - b.qty_sold - b.qty_reserved);
            return `
              <div class="list-item">
                <div>
                  <strong>${p ? p.name : b.sku}</strong>
                  <div style="font-size:0.78rem;color:#9b9ba5;">
                    Asignado: ${b.qty_assigned} • Vendido: ${b.qty_sold} • Apartado: ${b.qty_reserved}
                  </div>
                </div>
                <span class="badge">${avail > 0 ? `Disp: ${avail}` : "No tiene piezas"}</span>
              </div>
            `;
          })
          .join("")
      : `<p class="empty-msg">No tiene piezas asignadas.</p>`;
  }

  const today = new Date().toISOString().slice(0, 10);
  const mySales = sales.filter(
    (s) => s.seller_user_id === activeUser.user_id && s.created_at.startsWith(today) && s.status === "paid"
  );
  const cashExpected = mySales.filter((s) => s.payment_method === "cash").reduce((a, s) => a + s.total_mxn, 0);
  const transferTotal = mySales.filter((s) => s.payment_method === "transfer").reduce((a, s) => a + s.total_mxn, 0);
  const cardTotal = mySales.filter((s) => s.payment_method === "card").reduce((a, s) => a + s.total_mxn, 0);
  const commTotal = mySales.reduce((a, s) => a + (s.commission_due_mxn || 0), 0);

  if (el("shift-summary")) {
    el("shift-summary").innerHTML = `
      Efectivo esperado: <strong>${fmt(cashExpected)}</strong> •
      Transferencia: <strong>${fmt(transferTotal)}</strong> •
      Tarjeta: <strong>${fmt(cardTotal)}</strong> •
      Comisión: <strong>${fmt(commTotal)}</strong>
    `;
  }
  if (el("expected-cash-total")) el("expected-cash-total").textContent = fmt(cashExpected);
  renderDenomChips("expected-cash-breakdown", calcCashBreakdown(cashExpected));

  const closuresList = el("closures-list");
  if (closuresList) {
    const visibleClosures = isAdmin() ? closures : closures.filter((c) => c.user_id === activeUser.user_id);
    closuresList.innerHTML = visibleClosures.length
      ? visibleClosures
          .slice()
          .reverse()
          .map((c) => {
            const u = users.find((x) => x.user_id === c.user_id);
            return `
              <div class="list-item">
                <div>
                  <strong>${u ? u.name : c.user_id} — ${c.date}</strong>
                  <div style="font-size:0.78rem;color:#9b9ba5;">
                    Asig: ${c.opening_assigned_qty} | Vend: ${c.sold_qty} | Dev: ${c.returned_qty} | Falt: ${c.missing_qty}<br/>
                    Efectivo esp: ${fmt(c.cash_expected)} / Cont: ${fmt(c.cash_counted)} | Com: ${fmt(c.commission_calculated)}
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
                  <span class="badge">${c.status}</span>
                  ${
                    isAdmin() && c.status === "discrepancy"
                      ? `<button type="button" class="qty-btn approve-closure" data-id="${c.closure_id}" style="width:auto;padding:0 8px;font-size:0.75rem;">Aprobar</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")
      : `<p class="empty-msg">Sin cortes registrados.</p>`;

    closuresList.querySelectorAll(".approve-closure").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clo = closures.find((x) => x.closure_id === btn.dataset.id);
        if (clo) {
          clo.status = "approved";
          persistAll();
          renderClosureTab();
        }
      });
    });
  }
}

el("fill-expected-cash-btn")?.addEventListener("click", () => {
  const today = new Date().toISOString().slice(0, 10);
  const cashExpected = sales
    .filter((s) => s.seller_user_id === activeUser.user_id && s.created_at.startsWith(today) && s.status === "paid" && s.payment_method === "cash")
    .reduce((a, s) => a + s.total_mxn, 0);

  const bd = calcCashBreakdown(cashExpected);
  const map = new Map([...bd.bills, ...bd.coins].map((x) => [x.value, x.count]));

  document.querySelectorAll(".denom-qty").forEach((inp) => {
    const val = parseFloat(inp.dataset.value);
    inp.value = map.get(val) || "";
  });

  if (el("cash-counted")) el("cash-counted").value = cashExpected.toFixed(2);
  if (el("counted-breakdown-total")) el("counted-breakdown-total").textContent = fmt(cashExpected);
});

el("assign-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  adjustSellerBag({
    sku: el("assign-sku").value,
    targetUserId: el("assign-user").value,
    qty: el("assign-qty").value,
    action: "add"
  });
});

el("closure-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const cashCounted = parseFloat(el("cash-counted")?.value || 0) || 0;
  const missingQty = parseInt(el("missing-qty")?.value || 0, 10) || 0;
  const adminNotes = (el("closure-notes")?.value || "").trim();

  const today = new Date().toISOString().slice(0, 10);
  const mySales = sales.filter(
    (s) => s.seller_user_id === activeUser.user_id && s.created_at.startsWith(today) && s.status === "paid"
  );
  const cashExpected = mySales.filter((s) => s.payment_method === "cash").reduce((a, s) => a + s.total_mxn, 0);
  const transferTotal = mySales.filter((s) => s.payment_method === "transfer").reduce((a, s) => a + s.total_mxn, 0);
  const cardTotal = mySales.filter((s) => s.payment_method === "card").reduce((a, s) => a + s.total_mxn, 0);
  const commissionCalculated = mySales.reduce((a, s) => a + (s.commission_due_mxn || 0), 0);

  const { location_type, location_id } = getLocationForUser();
  const myBals = balances.filter((b) => b.location_type === location_type && b.location_id === location_id);
  const openingAssignedQty = myBals.reduce((a, b) => a + b.qty_assigned, 0);
  const soldQty = myBals.reduce((a, b) => a + b.qty_sold, 0);
  const returnedQty = Math.max(0, openingAssignedQty - soldQty - missingQty);

  const status = Math.abs(cashCounted - cashExpected) < 0.01 && missingQty === 0 ? "balanced" : "discrepancy";

  closures.push({
    closure_id: `clo_${Date.now()}`,
    user_id: activeUser.user_id,
    date: today,
    opening_assigned_qty: openingAssignedQty,
    sold_qty: soldQty,
    returned_qty: returnedQty,
    missing_qty: missingQty,
    cash_expected: cashExpected,
    cash_counted: cashCounted,
    transfer_total: transferTotal,
    card_total: cardTotal,
    commission_calculated: commissionCalculated,
    status,
    admin_notes: adminNotes
  });

  if (missingQty > 0) {
    logMovement({
      type: "incident",
      from_loc: `${location_type}:${location_id}`,
      to_loc: "incident_review",
      sku: myBals[0]?.sku || "GENERAL",
      qty: missingQty,
      notes: adminNotes || "Faltante reportado en corte de caja"
    });
  }

  persistAll();
  e.target.reset();
  if (el("counted-breakdown-total")) el("counted-breakdown-total").textContent = "$0.00";
  renderClosureTab();
  alert(`Corte guardado como: ${status}`);
});

// --- HISTORIAL ---
function renderHistory() {
  const list = el("history-list");
  const totalBadge = el("history-total");
  if (!list) return;

  const visibleSales = isAdmin() ? sales : sales.filter((s) => s.seller_user_id === activeUser.user_id);
  const total = visibleSales.filter((s) => s.status !== "cancelled").reduce((a, s) => a + s.total_mxn, 0);
  if (totalBadge) totalBadge.textContent = fmt(total);

  if (visibleSales.length === 0) {
    list.innerHTML = `<p class="empty-msg">Aún no hay ventas registradas.</p>`;
    return;
  }

  list.innerHTML = visibleSales
    .slice()
    .reverse()
    .map((s) => {
      const seller = users.find((u) => u.user_id === s.seller_user_id);
      const cashInfo = s.payment_method === "cash" ? ` • Rec: ${fmt(s.received_mxn)} / Camb: ${fmt(s.change_mxn)}` : "";
      const commInfo = s.commission_due_mxn > 0 ? ` • Com: ${fmt(s.commission_due_mxn)}` : "";
      return `
        <div class="list-item">
          <div>
            <strong>#${s.folio} — ${s.customer}</strong>
            <div style="font-size:0.78rem;color:#9b9ba5;">
              ${seller ? seller.name : s.seller_user_id} • ${s.status} • ${s.payment_method}${cashInfo}${commInfo}
            </div>
          </div>
          <div style="color:#d4af37;font-weight:700;">${fmt(s.total_mxn)}</div>
        </div>
      `;
    })
    .join("");
}

// --- PDF + QR ---
function generateReceiptPDF(sale) {
  const qrContainer = el("qr-hidden");
  if (!qrContainer || !window.jspdf || !window.QRCode) return;
  qrContainer.innerHTML = "";
  new QRCode(qrContainer, { text: INSTAGRAM_URL, width: 120, height: 120, correctLevel: QRCode.CorrectLevel.M });

  setTimeout(() => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: [80, 165] });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("LAWLEL", 40, 12, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Joyería en Plata .925", 40, 16, { align: "center" });
    doc.text(`Folio: #${sale.folio} • ${sale.status.toUpperCase()}`, 40, 21, { align: "center" });
    doc.text(`Cliente: ${sale.customer}`, 40, 25, { align: "center" });
    doc.line(6, 28, 74, 28);

    let y = 34;
    doc.setFontSize(8.5);
    sale.items.forEach((item) => {
      doc.text(`${item.qty}x ${item.name}`, 6, y);
      doc.text(fmt(item.unit_price_mxn * item.qty), 74, y, { align: "right" });
      y += 5;
    });

    doc.line(6, y + 1, 74, y + 1);
    y += 7;
    if (sale.fee_mxn > 0) {
      doc.setFontSize(8);
      doc.text(`Comisión terminal: ${fmt(sale.fee_mxn)}`, 6, y);
      y += 5;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("TOTAL:", 6, y);
    doc.text(fmt(sale.total_mxn), 74, y, { align: "right" });
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Método: ${sale.payment_method}`, 6, y);
    y += 4.5;

    if (sale.payment_method === "cash") {
      doc.text(`Monto recibido: ${fmt(sale.received_mxn)}`, 6, y);
      y += 4.5;
      doc.setFont("helvetica", "bold");
      doc.text(`Cambio: ${fmt(sale.change_mxn)}`, 6, y);
      y += 6;
    } else {
      y += 2;
    }

    const canvas = qrContainer.querySelector("canvas");
    if (canvas) {
      doc.addImage(canvas.toDataURL("image/png"), "PNG", 27, y, 26, 26);
      y += 30;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text("Escanea y síguenos en @LAWLEL_925", 40, y, { align: "center" });
    doc.text("¡Gracias por tu compra!", 40, y + 4, { align: "center" });
    doc.save(`Recibo_LAWLEL_${sale.folio}.pdf`);
  }, 100);
}

// --- COBRAR ---
el("checkout-btn")?.addEventListener("click", () => {
  if (cart.length === 0) return alert("Agrega al menos una pieza al carrito.");

  const subtotal = getCartSubtotal();
  const fee_mxn = paymentMethod === "card" ? parseFloat(el("card-fee")?.value || 0) || 0 : 0;
  const total_mxn = subtotal + fee_mxn;

  let received_mxn = total_mxn;
  let change_mxn = 0;

  if (paymentMethod === "cash") {
    received_mxn = parseFloat(el("amount-received")?.value);
    if (isNaN(received_mxn) || received_mxn < total_mxn) {
      return alert("Ingresa un monto recibido igual o mayor al total.");
    }
    change_mxn = received_mxn - total_mxn;
  }

  const { location_type, location_id } = getLocationForUser();
  for (const item of cart) {
    if (availableQty(item.sku) < item.qty) return alert(`No tiene piezas suficientes de ${item.name}.`);
  }

  const folio = String(sales.length + 1).padStart(5, "0");
  const status = paymentMethod === "layaway" ? "layaway" : "paid";
  const commission_due_mxn = status === "paid" ? subtotal * (activeUser.commission_rate || 0) : 0;

  const sale = {
    sale_id: `sale_${Date.now()}`,
    folio,
    seller_user_id: activeUser.user_id,
    created_at: new Date().toISOString(),
    customer: (el("customer-name")?.value || "").trim() || "Cliente general",
    status,
    payment_method: paymentMethod,
    subtotal_mxn: subtotal,
    fee_mxn,
    total_mxn,
    received_mxn,
    change_mxn,
    commission_due_mxn,
    commission_paid_status: "pending",
    items: cart.map((i) => ({ ...i }))
  };

  for (const item of cart) {
    const bal = ensureBalance(item.sku, location_type, location_id);
    if (status === "layaway") bal.qty_reserved += item.qty;
    else bal.qty_sold += item.qty;
    bal.updated_at = new Date().toISOString();

    logMovement({
      type: status === "layaway" ? "deposit" : "sale",
      from_loc: `${location_type}:${location_id}`,
      to_loc: "customer",
      sku: item.sku,
      qty: item.qty,
      unit_price_mxn: item.price_mxn,
      payment_method: paymentMethod,
      reference_folio: folio
    });
  }

  sales.push(sale);
  persistAll();
  generateReceiptPDF(sale);

  cart = [];
  if (el("customer-name")) el("customer-name").value = "";
  if (el("amount-received")) el("amount-received").value = "";
  if (el("card-fee")) el("card-fee").value = "";
  renderAll();
});

function renderAll() {
  applyRolePermissions();
  renderProducts();
  renderCart();
  renderSellersSummary();
  renderHistory();
  renderClosureTab();
}

buildDenomInputs();
renderRoleSelector();
renderAll();