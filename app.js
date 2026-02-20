const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const state = {
  restaurant: {
    name: 'The Royal Tandoor',
    address: 'MG Road, Bengaluru, Karnataka',
    mode: 'Dine-In + Delivery',
  },
  deliveryOrders: [
    { platform: 'Zomato', orderId: 'Z-8451', items: 'Butter Chicken x2, Naan x4', eta: '18 mins', amount: 890, status: 'Cooking' },
    { platform: 'Swiggy', orderId: 'S-3302', items: 'Paneer Tikka x1, Jeera Rice x1', eta: '12 mins', amount: 520, status: 'Packed' },
    { platform: 'Zomato', orderId: 'Z-8452', items: 'Masala Dosa x3, Filter Coffee x2', eta: '22 mins', amount: 460, status: 'New' },
  ],
  tableOrders: [
    { table: 4, waiter: 'Rahul', items: 'Dal Makhani, Garlic Naan x3', amount: 640, status: 'Served' },
    { table: 7, waiter: 'Anita', items: 'Veg Biryani x2, Raita', amount: 550, status: 'Preparing' },
    { table: 2, waiter: 'Sanjay', items: 'Mango Lassi x3, Chaat Platter', amount: 420, status: 'New' },
  ],
  inventory: [
    { item: 'Basmati Rice', qty: 62, unit: 'kg', dailyUse: 10 },
    { item: 'Paneer', qty: 18, unit: 'kg', dailyUse: 5 },
    { item: 'Cooking Oil', qty: 35, unit: 'l', dailyUse: 4 },
    { item: 'Wheat Flour', qty: 52, unit: 'kg', dailyUse: 8 },
  ],
  deliveriesToday: [
    { item: 'Tomatoes', qty: 25, unit: 'kg', at: '08:45 AM' },
    { item: 'Curd', qty: 20, unit: 'kg', at: '11:20 AM' },
  ],
  menu: [
    { name: 'Butter Chicken', price: 420 },
    { name: 'Paneer Tikka', price: 310 },
    { name: 'Veg Biryani', price: 260 },
    { name: 'Masala Dosa', price: 130 },
  ],
};

const metricsGrid = document.getElementById('metricsGrid');
const deliveryOrders = document.getElementById('deliveryOrders');
const tableOrders = document.getElementById('tableOrders');
const insights = document.getElementById('insights');
const deliveryLog = document.getElementById('deliveryLog');
const stockHealth = document.getElementById('stockHealth');
const ownerDashboard = document.getElementById('ownerDashboard');
const menuList = document.getElementById('menuList');
const lastUpdated = document.getElementById('lastUpdated');

function totalOrders() {
  return state.deliveryOrders.length + state.tableOrders.length;
}

function dayEarnings() {
  const delivery = state.deliveryOrders.reduce((s, o) => s + o.amount, 0);
  const dineIn = state.tableOrders.reduce((s, o) => s + o.amount, 0);
  return delivery + dineIn;
}

function monthEarnings() {
  return dayEarnings() * 26;
}

function renderMetrics() {
  const metrics = [
    ['Today Earnings', inr.format(dayEarnings())],
    ['Month Earnings', inr.format(monthEarnings())],
    ['Total Orders Today', totalOrders()],
    ['Avg Order Value', inr.format(Math.round(dayEarnings() / totalOrders()))],
    ['Kitchen Load', `${Math.min(100, 45 + totalOrders() * 4)}%`],
    ['Pending Orders', state.deliveryOrders.filter((o) => o.status !== 'Packed').length + state.tableOrders.filter((o) => o.status !== 'Served').length],
  ];

  metricsGrid.innerHTML = metrics
    .map(
      ([label, value]) => `
      <div class="metric">
        <small>${label}</small>
        <h4>${value}</h4>
      </div>
    `,
    )
    .join('');
}

function renderOrders() {
  deliveryOrders.innerHTML = state.deliveryOrders
    .map(
      (o) => `
    <div class="list-item">
      <div class="title">${o.platform} · ${o.orderId} · ${inr.format(o.amount)}</div>
      <div class="sub">${o.items}</div>
      <div class="sub">Status: ${o.status} · ETA: ${o.eta}</div>
    </div>
  `,
    )
    .join('');

  tableOrders.innerHTML = state.tableOrders
    .map(
      (o) => `
    <div class="list-item">
      <div class="title">Table ${o.table} · ${inr.format(o.amount)} · ${o.status}</div>
      <div class="sub">Waiter: ${o.waiter}</div>
      <div class="sub">${o.items}</div>
    </div>
  `,
    )
    .join('');
}

function renderInsights() {
  const fastMoving = [...state.inventory].sort((a, b) => a.qty / a.dailyUse - b.qty / b.dailyUse)[0];
  const topDish = [...state.menu].sort((a, b) => b.price - a.price)[0];
  const cards = [
    `Peak hour expected: 8 PM - 10 PM. Keep 2 extra chefs on tandoor line.`,
    `${fastMoving.item} will run out in ${Math.ceil(fastMoving.qty / fastMoving.dailyUse)} day(s). Reorder now.`,
    `Highest priced dish: ${topDish.name} (${inr.format(topDish.price)}).`,
    `Estimated GST collection today: ${inr.format(Math.round(dayEarnings() * 0.05))}.`,
  ];

  insights.innerHTML = cards
    .map(
      (c) => `
      <div class="list-item">
        <div class="sub">${c}</div>
      </div>
    `,
    )
    .join('');
}

function renderInventory() {
  deliveryLog.innerHTML = state.deliveriesToday
    .map(
      (d) => `
      <div class="list-item">
        <div class="title">${d.item} · ${d.qty} ${d.unit}</div>
        <div class="sub">Received at ${d.at}</div>
      </div>
    `,
    )
    .join('');

  stockHealth.innerHTML = state.inventory
    .map((s) => {
      const daysLeft = Math.floor(s.qty / s.dailyUse);
      const risk = daysLeft <= 2 ? 'High Risk' : daysLeft <= 4 ? 'Medium Risk' : 'Healthy';
      return `
      <div class="list-item">
        <div class="title">${s.item}</div>
        <div class="sub">Stock: ${s.qty} ${s.unit} · Daily usage: ${s.dailyUse} ${s.unit}</div>
        <div class="sub">Days left: ${daysLeft} · ${risk}</div>
      </div>
    `;
    })
    .join('');

  const totalItems = state.inventory.length;
  const critical = state.inventory.filter((s) => s.qty / s.dailyUse <= 2).length;
  const stockValue = state.inventory.reduce((sum, s) => sum + s.qty * 120, 0);

  ownerDashboard.innerHTML = [
    `Critical SKUs: ${critical}`,
    `Tracked ingredients: ${totalItems}`,
    `Estimated stock value: ${inr.format(stockValue)}`,
    `Auto-purchase suggestion: place tomorrow morning for low stock ingredients.`,
  ]
    .map(
      (t) => `
      <div class="list-item"><div class="sub">${t}</div></div>
    `,
    )
    .join('');
}

function renderMenu() {
  menuList.innerHTML = state.menu
    .map(
      (m) => `
      <div class="list-item">
        <div class="title">${m.name}</div>
        <div class="sub">Price: ${inr.format(m.price)}</div>
      </div>
    `,
    )
    .join('');
}

function renderHeader() {
  document.getElementById('restaurantNameDisplay').textContent = state.restaurant.name;
  document.getElementById('restaurantAddressDisplay').textContent = state.restaurant.address;
  document.getElementById('businessMode').textContent = state.restaurant.mode;
  document.getElementById('restaurantName').value = state.restaurant.name;
  document.getElementById('restaurantAddress').value = state.restaurant.address;
  document.getElementById('modeSelector').value = state.restaurant.mode;
}

function renderAll() {
  renderHeader();
  renderMetrics();
  renderOrders();
  renderInsights();
  renderInventory();
  renderMenu();
  lastUpdated.textContent = new Date().toLocaleTimeString('en-IN');
}

function randomUpdate() {
  const statuses = ['New', 'Cooking', 'Packed', 'Served', 'Preparing'];
  state.deliveryOrders.forEach((o) => {
    o.status = statuses[Math.floor(Math.random() * 3)];
    o.eta = `${10 + Math.floor(Math.random() * 15)} mins`;
  });
  state.tableOrders.forEach((o) => {
    o.status = statuses[2 + Math.floor(Math.random() * 3)];
  });
}

function bootTabs() {
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      navBtns.forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-section').forEach((s) => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

function bindForms() {
  document.getElementById('deliveryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const item = document.getElementById('itemName').value.trim();
    const qty = Number(document.getElementById('itemQty').value);
    if (!item || !qty) return;

    state.deliveriesToday.unshift({ item, qty, unit: 'kg', at: new Date().toLocaleTimeString('en-IN') });
    const stockItem = state.inventory.find((x) => x.item.toLowerCase() === item.toLowerCase());
    if (stockItem) {
      stockItem.qty += qty;
    } else {
      state.inventory.push({ item, qty, unit: 'kg', dailyUse: Math.max(1, Math.floor(qty / 4)) });
    }
    e.target.reset();
    renderInventory();
    renderInsights();
  });

  document.getElementById('personalizationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.restaurant.name = document.getElementById('restaurantName').value.trim();
    state.restaurant.address = document.getElementById('restaurantAddress').value.trim();
    state.restaurant.mode = document.getElementById('modeSelector').value;
    renderHeader();
  });

  document.getElementById('menuForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('menuItem').value.trim();
    const price = Number(document.getElementById('menuPrice').value);
    if (!name || !price) return;

    const existing = state.menu.find((m) => m.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      existing.price = price;
    } else {
      state.menu.push({ name, price });
    }

    e.target.reset();
    renderMenu();
    renderInsights();
  });
}

bootTabs();
bindForms();
renderAll();
setInterval(() => {
  randomUpdate();
  renderAll();
}, 15000);
