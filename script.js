// Food menu data (prices in Indian Rupees ₹)
const MENU = [
  { id: 'pizza', name: 'Pizza 🍕', price: 249, img: 'assets/images/pizza.svg' },
  { id: 'burger', name: 'Burger 🍔', price: 149, img: 'assets/images/burger.jpg' },
  { id: 'fries', name: 'French Fries 🍟', price: 99, img: 'assets/images/fries.svg' },
  { id: 'pasta', name: 'Pasta 🍝', price: 199, img: 'assets/images/pasta.jpg' },
  { id: 'momos', name: 'Momos 🥟', price: 119, img: 'assets/images/momos.jpg' },
  { id: 'biryani', name: 'Biryani 🍛', price: 199, img: 'assets/images/biryani.jpg' },
  { id: 'cake', name: 'Chocolate Cake 🍰', price: 129, img: 'assets/images/chocolate-cake.svg' },
  { id: 'icecream', name: 'Ice Cream 🍦', price: 89, img: 'assets/images/ice-cream.svg' },
  { id: 'coffee', name: 'Cold Coffee 🧋', price: 99, img: 'assets/images/cold-coffee.svg' }
];

const FUNNY_MESSAGES = [
  'Too slow! 😂',
  'Catch me if you can! 🏃',
  'NO is currently out of stock! 🤣'
];

// Simple app state
let escapeCount = 0;
let lastEscapeAt = 0;
let cart = {}; // { id: qty }
let selectedPayer = 'You Pay 💳';

// Elements
const screens = {
  proposal: document.getElementById('screen-proposal'),
  celebration: document.getElementById('screen-celebration'),
  menu: document.getElementById('screen-menu'),
  payment: document.getElementById('screen-payment'),
  booking: document.getElementById('screen-booking'),
  confirm: document.getElementById('screen-confirm')
};

const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const noMsg = document.getElementById('no-msg');
const topRestart = document.getElementById('top-restart');
const dateInput = document.getElementById('date-input');

// Helper: switch active screen
function showScreen(name) {
  ['proposal', 'menu', 'payment', 'booking', 'confirm'].forEach((key) => {
    screens[key].classList.toggle('hidden', key !== name);
  });
  topRestart.classList.toggle('hidden', name === 'proposal');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 1. Floating Hearts Background
function startFloatingHearts() {
  const bg = document.getElementById('hearts-bg');
  const icons = ['❤️', '💖', '💕', '💜', '✨'];
  setInterval(() => {
    const heart = document.createElement('span');
    heart.className = 'heart-float';
    heart.textContent = icons[Math.floor(Math.random() * icons.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.fontSize = 14 + Math.random() * 18 + 'px';
    const duration = 5 + Math.random() * 5;
    heart.style.animationDuration = duration + 's';
    bg.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000);
  }, 600);
}

// 2. Simple Confetti & Fireworks
function launchCelebrationFX() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#ff2e63', '#ff85b3', '#a855f7', '#fbbf24', '#38bdf8', '#34d399'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height * 0.5,
    vx: (Math.random() - 0.5) * 5,
    vy: 2.5 + Math.random() * 4.5,
    size: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    isHeart: Math.random() < 0.25
  }));

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = 0;

    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < canvas.height + 20) active++;

      if (p.isHeart) {
        ctx.font = '16px sans-serif';
        ctx.fillText('❤️', p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      }
    });

    if (active > 0) requestAnimationFrame(animate);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animate();
}

// 3. Proposal Screen: NO escapes when touched/approached & YES grows
function escapeNoButton(pointerX = null, pointerY = null) {
  const now = Date.now();
  if (now - lastEscapeAt < 90) return;
  lastEscapeAt = now;

  noBtn.classList.add('escaping');
  const btnW = noBtn.offsetWidth || 110;
  const btnH = noBtn.offsetHeight || 48;
  const minX = 16;
  const minY = 70;
  const maxX = Math.max(minX + 10, window.innerWidth - btnW - 16);
  const maxY = Math.max(minY + 10, window.innerHeight - btnH - 16);
  const yesRect = yesBtn.getBoundingClientRect();

  let nextX = minX;
  let nextY = minY;

  for (let i = 0; i < 20; i++) {
    const cx = minX + Math.random() * (maxX - minX);
    const cy = minY + Math.random() * (maxY - minY);

    const overlapsYes =
      cx < yesRect.right + 16 &&
      cx + btnW > yesRect.left - 16 &&
      cy < yesRect.bottom + 16 &&
      cy + btnH > yesRect.top - 16;

    const farFromTouch =
      pointerX === null ||
      Math.hypot(cx + btnW / 2 - pointerX, cy + btnH / 2 - pointerY) > 120;

    nextX = cx;
    nextY = cy;
    if (!overlapsYes && farFromTouch) break;
  }

  noBtn.style.left = Math.floor(nextX) + 'px';
  noBtn.style.top = Math.floor(nextY) + 'px';

  noMsg.textContent = FUNNY_MESSAGES[escapeCount % FUNNY_MESSAGES.length];
  noMsg.classList.remove('hidden');

  escapeCount++;
  const scale = Math.min(1 + escapeCount * 0.14, 2.2);
  yesBtn.style.transform = `scale(${scale})`;
}

// Escape when cursor approaches, hovers, or finger tries to touch it
document.addEventListener('mousemove', (e) => {
  if (screens.proposal.classList.contains('hidden')) return;
  const r = noBtn.getBoundingClientRect();
  const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
  if (dist < 95) escapeNoButton(e.clientX, e.clientY);
});

noBtn.addEventListener('mouseenter', (e) => escapeNoButton(e.clientX, e.clientY));
noBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  escapeNoButton(e.clientX, e.clientY);
});
noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const t = e.touches[0];
  escapeNoButton(t ? t.clientX : null, t ? t.clientY : null);
}, { passive: false });
noBtn.addEventListener('click', (e) => {
  e.preventDefault();
  escapeNoButton();
});

yesBtn.addEventListener('click', () => {
  noBtn.classList.add('hidden');
  screens.celebration.classList.remove('hidden');
  launchCelebrationFX();
});

document.getElementById('go-menu-btn').addEventListener('click', () => {
  screens.celebration.classList.add('hidden');
  showScreen('menu');
});

// 5. Restaurant Menu & Cart
function getTotalBill() {
  return MENU.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);
}

function renderMenu() {
  const grid = document.getElementById('menu-grid');
  grid.innerHTML = MENU.map((item) => `
    <div class="food-card">
      <img src="${item.img}" alt="${item.name}" />
      <div class="food-info">
        <div class="food-top">
          <span>${item.name}</span>
          <span class="price">₹${item.price}</span>
        </div>
        <button class="btn btn-primary" type="button" onclick="addToCart('${item.id}')">
          Add to Cart 🛒
        </button>
      </div>
    </div>
  `).join('');
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const selected = MENU.filter((item) => cart[item.id] > 0);

  if (selected.length === 0) {
    list.innerHTML = '<p>No items selected yet! 😋</p>';
  } else {
    list.innerHTML = selected.map((item) => `
      <div class="cart-row">
        <span>${item.name} (₹${item.price * cart[item.id]})</span>
        <div class="qty-btns">
          <button type="button" onclick="changeQty('${item.id}', -1)">-</button>
          <span>${cart[item.id]}</span>
          <button type="button" onclick="changeQty('${item.id}', 1)">+</button>
          <button type="button" onclick="removeItem('${item.id}')">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('total-bill').textContent = '₹' + getTotalBill();
}

window.addToCart = (id) => {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
};

window.changeQty = (id, delta) => {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
};

window.removeItem = (id) => {
  delete cart[id];
  renderCart();
};

document.getElementById('to-payment-btn').addEventListener('click', () => {
  if (getTotalBill() === 0) {
    alert('Please add at least one food item first! 🍕😋');
    return;
  }
  updatePaySummary();
  showScreen('payment');
});

// 4. Who Will Pay? (Only She Pays!)
function updatePaySummary() {
  const total = getTotalBill();
  const summary = document.getElementById('pay-summary');
  summary.innerHTML = `Total Bill: <strong>₹${total}</strong> — You Pay ₹${total}, I Pay ₹0 😂💳`;
}

document.querySelectorAll('.pay-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedPayer = 'You Pay 💳';
    btn.classList.add('selected');
    updatePaySummary();
  });
});

document.getElementById('back-menu-btn').addEventListener('click', () => showScreen('menu'));
document.getElementById('to-booking-btn').addEventListener('click', () => {
  selectedPayer = 'You Pay 💳';
  showScreen('booking');
});

// 7. Date & Time Booking (Prevent Past Dates)
function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

dateInput.min = getTodayISO();

document.getElementById('back-pay-btn').addEventListener('click', () => showScreen('payment'));

document.getElementById('booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const restaurant = document.getElementById('restaurant-input').value;
  const date = dateInput.value;
  const time = document.getElementById('time-input').value;
  const message = document.getElementById('message-input').value.trim();
  const errEl = document.getElementById('form-error');

  if (!restaurant || !date || !time) {
    errEl.textContent = 'Please select restaurant, date, and time! 🥰';
    errEl.classList.remove('hidden');
    return;
  }

  if (date < getTodayISO()) {
    errEl.textContent = 'Please pick today or a future date — no past dates! 📅😂';
    errEl.classList.remove('hidden');
    return;
  }

  errEl.classList.add('hidden');

  // Fill Final Confirmation
  document.getElementById('out-restaurant').textContent = restaurant;
  document.getElementById('out-date').textContent = date;
  document.getElementById('out-time').textContent = time;
  document.getElementById('out-payer').textContent = selectedPayer;
  document.getElementById('out-total').textContent = '₹' + getTotalBill();

  const selected = MENU.filter((item) => cart[item.id] > 0);
  document.getElementById('out-food').innerHTML = selected
    .map((item) => `<li>${item.name} × ${cart[item.id]} — ₹${item.price * cart[item.id]}</li>`)
    .join('');

  const msgWrap = document.getElementById('out-msg-wrap');
  if (message) {
    document.getElementById('out-msg').textContent = message;
    msgWrap.classList.remove('hidden');
  } else {
    msgWrap.classList.add('hidden');
  }

  showScreen('confirm');
  launchCelebrationFX();
});

// 8. Print & Restart
document.getElementById('print-btn').addEventListener('click', () => window.print());

function restartAll() {
  escapeCount = 0;
  cart = {};
  selectedPayer = 'You Pay 💳';

  noBtn.classList.remove('hidden', 'escaping');
  noBtn.style.left = '';
  noBtn.style.top = '';
  yesBtn.style.transform = '';
  noMsg.classList.add('hidden');

  document.getElementById('booking-form').reset();
  document.getElementById('form-error').classList.add('hidden');
  screens.celebration.classList.add('hidden');

  renderCart();
  showScreen('proposal');
}

document.getElementById('restart-btn').addEventListener('click', restartAll);
topRestart.addEventListener('click', restartAll);

// Init
startFloatingHearts();
renderMenu();
renderCart();
