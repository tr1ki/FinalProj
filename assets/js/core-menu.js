// Menu filter and simple cart logic

let cart = { items: [], total: 0 };
const CART_KEY = 'bobo_cart_v1';
const ORDER_HISTORY_KEY = 'bobo_order_history';
const USERS_KEY = 'bobo_auth_users';

// Get order history (helper function if core-profile.js not loaded yet)
function getOrderHistory() {
    try {
        const orders = localStorage.getItem(ORDER_HISTORY_KEY);
        return orders ? JSON.parse(orders) : [];
    } catch {
        return [];
    }
}

function getAllUsers() {
    try {
        const raw = localStorage.getItem(USERS_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveAllUsers(users) {
    try {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {
        console.error('Failed to save users:', e);
    }
}

function getStoredUserRecord(email, fallback) {
    if (!email) return fallback || null;
    const users = getAllUsers();
    return users[email] || fallback || null;
}

function initializeMenuFilter() {
    const menuFilter = document.querySelector('.menu-filter');
    menuFilter && menuFilter.addEventListener('change', e => {
        filterMenuItems(e.target.value);
        playSound('click');
    });
}

function filterMenuItems(cat) {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        const c = item.dataset.category;
        switch (cat) {
            case 'pizzas':
                item.style.display = c === 'pizza' ? 'block' : 'none';
                break;
            case 'drinks':
                item.style.display = c === 'drink' ? 'block' : 'none';
                break;
            default:
                item.style.display = 'block';
        }
        animateElement(item, { opacity: '1', transform: 'scale(1)' });
    });

    // Hide entire sections with no visible items
    document.querySelectorAll('.menu-section').forEach(section => {
        const visible = [...section.querySelectorAll('.menu-item')].some(it => it.style.display !== 'none');
        section.style.display = visible ? 'block' : 'none';
    });
}

function addToCart(item) {
    const existing = cart.items.find(i => i.name === item.name && i.price === item.price);
    existing ? (existing.quantity += 1) : cart.items.push({ ...item, quantity: 1 });
    persistCart();
    updateCartDisplay();
    playSound('cart');
    showCartAnimation();
}

function updateCartDisplay() {
    const cartCount = document.querySelector('.cart-count');
    cart.total = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
    if (cartCount) {
        cartCount.textContent = cart.items.reduce((s, i) => s + i.quantity, 0);
        cartCount.style.display = cart.items.length ? 'block' : 'none';
    }
	// sync floating cart count
	const floatingBtn = document.querySelector('.floating-cart-btn .cart-count');
	if (floatingBtn) {
		floatingBtn.textContent = cart.items.reduce((s, i) => s + i.quantity, 0);
		const btnWrap = document.querySelector('.floating-cart-btn');
		if (btnWrap) btnWrap.style.display = cart.items.length ? 'inline-flex' : 'inline-flex';
	}
    const totalEl = document.querySelector('.cart-total');
    if (totalEl) totalEl.textContent = `$${cart.total.toFixed(2)}`;
    const drawerSubtotal = document.querySelector('.cart-subtotal');
    if (drawerSubtotal) drawerSubtotal.textContent = `$${cart.total.toFixed(2)}`;
    renderCartDrawerItems();
}

function showCartAnimation() {
    const cartButton = document.querySelector('.cart-button');
    animateElement(cartButton, { transform: 'scale(1.2)' }, 150);
    setTimeout(() => animateElement(cartButton, { transform: 'scale(1)' }, 150), 150);
}

function wireOrderButtons() {
    document.querySelectorAll('.card-button, .order-button').forEach(btn => {
        btn.addEventListener('click', e => {
            e.preventDefault();
            const card = btn.closest('.card');
            const titleEl = card.querySelector('h3, h4');
            const priceEl = card.querySelector('.price');
            if (!titleEl || !priceEl) return;
            const name = titleEl.textContent;
            const price = parseFloat(priceEl.textContent.replace('$', ''));
            addToCart({ id: Date.now(), name, price });
        });
    });

    // open/close cart drawer
    const cartBtn = document.querySelector('.cart-button');
    const drawer = document.getElementById('cart-drawer');
    const closeBtn = drawer ? drawer.querySelector('.cart-close') : null;
    cartBtn && cartBtn.addEventListener('click', openCartDrawer);
    closeBtn && closeBtn.addEventListener('click', closeCartDrawer);
    drawer && drawer.addEventListener('click', (e) => { /* drawer click-through disabled */ });

    // ESC to close cart
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCartDrawer(); });

    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(p => p.addEventListener('click', () => {
        pills.forEach(x => x.classList.remove('active'));
        p.classList.add('active');
        filterMenuItems(p.dataset.filter || 'all');
    }));

    const checkoutBtn = document.getElementById('checkout-button');
    checkoutBtn && checkoutBtn.addEventListener('click', openCheckoutModal);
    const continueBtn = document.getElementById('continue-shopping');
    continueBtn && continueBtn.addEventListener('click', closeCartDrawer);

	// Floating cart button on menu page
	if (window.location.pathname.includes('menu.html')) {
		// make the top nav cart button stick to viewport
		document.body.classList.add('menu-float-cart');
		// ensure the existing button opens the drawer
		const topCartBtn = document.querySelector('.cart-button');
		topCartBtn && topCartBtn.addEventListener('click', openCartDrawer);
	}
}

function renderCartDrawerItems() {
    const container = document.getElementById('cart-items');
    if (!container) return;
    container.innerHTML = '';
    if (cart.items.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        return;
    }
    cart.items.forEach((it, idx) => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
            <div>
                <div class="cart-item-name">${it.name}</div>
                <div class="qty-controls" data-idx="${idx}">
                    <button class="qty-btn qty-dec" aria-label="Decrease">−</button>
                    <span class="qty">${it.quantity}</span>
                    <button class="qty-btn qty-inc" aria-label="Increase">+</button>
                    <button class="qty-btn qty-rem" aria-label="Remove" title="Remove" style="width:auto;border-radius:6px;padding:0 8px">Remove</button>
                </div>
            </div>
            <div class="cart-item-price">$${(it.price * it.quantity).toFixed(2)}</div>
        `;
        container.appendChild(row);
    });

    container.querySelectorAll('.qty-controls').forEach(ctrl => {
        const idx = parseInt(ctrl.getAttribute('data-idx'));
        ctrl.querySelector('.qty-inc').addEventListener('click', () => { cart.items[idx].quantity += 1; persistCart(); updateCartDisplay(); });
        ctrl.querySelector('.qty-dec').addEventListener('click', () => { cart.items[idx].quantity = Math.max(1, cart.items[idx].quantity - 1); persistCart(); updateCartDisplay(); });
        ctrl.querySelector('.qty-rem').addEventListener('click', () => { cart.items.splice(idx, 1); persistCart(); updateCartDisplay(); });
    });
}

function persistCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
}

function restoreCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (raw) cart = JSON.parse(raw);
    } catch {}
}

function openCheckoutModal() {
    if (cart.items.length === 0) { 
        showNotification('Your cart is empty', 'error'); 
        return; 
    }

    const currentUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    if (!currentUser) {
        showNotification('Please sign in to place an order', 'error');
        if (typeof showSignInModal === 'function') showSignInModal();
        return;
    }

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">Checkout</div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group"><label>Name</label><input class="input" id="chk-name" placeholder="Your name" required></div>
            <div class="form-group"><label>Email</label><input class="input" id="chk-email" placeholder="you@example.com" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Phone</label><input class="input" id="chk-phone" placeholder="+7 777 083 16 18" required></div>
          </div>
          <div class="form-group"><label>Address</label><input class="input" id="chk-addr" placeholder="Street, house, apt" required></div>
          <div class="form-row">
            <div class="form-group"><label>Payment</label><select id="chk-pay" class="input"><option>Cash</option><option>Card</option></select></div>
            <div class="form-group"><label>Comment</label><input class="input" id="chk-note" placeholder="Optional"></div>
          </div>
          <div style="margin-top:0.5rem;font-weight:600">Total: $${cart.total.toFixed(2)}</div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="chk-cancel">Cancel</button>
          <button class="btn btn-primary" id="chk-confirm">Place Order</button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);

    if (typeof maskKzPhoneInput === 'function') maskKzPhoneInput(backdrop.querySelector('#chk-phone'));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.remove(); });
    backdrop.querySelector('#chk-cancel').addEventListener('click', () => backdrop.remove());

    // ==== PREFILL WITH BUTTON ====
    const storedRecord = getStoredUserRecord(currentUser.email, currentUser);
    const nameInput = backdrop.querySelector('#chk-name');
    const emailInput = backdrop.querySelector('#chk-email');
    const phoneInput = backdrop.querySelector('#chk-phone');
    const addrInput = backdrop.querySelector('#chk-addr');

    function applyProfileData(record) {
        if (!record) return;
        if (nameInput) nameInput.value = record.name || '';
        if (emailInput) emailInput.value = record.email || '';
        if (phoneInput) phoneInput.value = record.phone || '';
        if (addrInput) addrInput.value = record.address || '';
    }

    // создаём кнопку вместо чекбокса
    const btnUseProfile = document.createElement('button');
    btnUseProfile.type = 'button';
    btnUseProfile.textContent = 'Use profile info';
    btnUseProfile.className = 'btn btn-secondary';
    btnUseProfile.style.marginBottom = '0.75rem';
    backdrop.querySelector('.modal-body').prepend(btnUseProfile);

    btnUseProfile.addEventListener('click', () => applyProfileData(storedRecord));

    // ==== CONFIRM ORDER ====
    backdrop.querySelector('#chk-confirm').addEventListener('click', () => {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const addr = addrInput.value.trim();
        [nameInput, emailInput, phoneInput, addrInput].forEach(el => el.classList.remove('input-error'));
        const messages = [];
        if (!name) { nameInput.classList.add('input-error'); messages.push('Name is required'); }
        if (!email) { emailInput.classList.add('input-error'); messages.push('Email is required'); }
        if (!phone) { phoneInput.classList.add('input-error'); messages.push('Phone is required'); }
        if (!addr) { addrInput.classList.add('input-error'); messages.push('Address is required'); }

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (email && !emailValid) { emailInput.classList.add('input-error'); messages.push('Email format looks invalid'); }

        const phoneValid = /^\+7 \d{3} \d{3} \d{2} \d{2}$/.test(phone);
        if (phone && !phoneValid) { phoneInput.classList.add('input-error'); messages.push('Phone must match +7 777 083 16 18'); }

        if (messages.length) { showModalError(backdrop, messages.join(' • ')); return; }

        // Save order
        if (currentUser) {
            const orders = getOrderHistory();
            const order = {
                id: Date.now(),
                email: currentUser.email,
                name, email, phone, address: addr,
                payment: backdrop.querySelector('#chk-pay').value,
                items: [...cart.items],
                total: cart.total,
                timestamp: new Date().toISOString()
            };
            orders.push(order);
            try { localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orders)); } catch (e) { console.error(e); }

            // Save updated user info
            try {
                const users = getAllUsers();
                const existing = users[currentUser.email] || { email: currentUser.email };
                existing.name = name || existing.name || currentUser.name || '';
                existing.phone = phone || existing.phone || '';
                existing.address = addr || existing.address || '';
                existing.createdAt = existing.createdAt || currentUser.createdAt || new Date().toISOString();
                users[currentUser.email] = existing;
                saveAllUsers(users);
            } catch (e) { console.error(e); }
        }

        showNotification('Order placed! Thank you!', 'success');
        cart = { items: [], total: 0 };
        persistCart();
        updateCartDisplay();
        const drawer = document.getElementById('cart-drawer');
        drawer && drawer.classList.remove('open');
        backdrop.remove();
    });
}

// Bootstrapping cart on app init
(function initCartOnLoad(){
    restoreCart();
    updateCartDisplay();
})();

function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;

    const nav = document.querySelector('.nav');
    const hamburger = document.querySelector('.hamburger-menu');
    if (nav && nav.classList.contains('active')) {
        nav.classList.remove('active');
    }
    if (hamburger && hamburger.classList.contains('active')) {
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    }

    drawer.classList.add('open');
    let backdrop = document.querySelector('.cart-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'cart-backdrop';
        document.body.appendChild(backdrop);
    }
    requestAnimationFrame(() => backdrop.classList.add('open'));
    backdrop.onclick = closeCartDrawer;
}

function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    const backdrop = document.querySelector('.cart-backdrop');
    if (backdrop) {
        backdrop.classList.remove('open');
        setTimeout(() => backdrop.remove(), 200);
    }
}




function showModalError(backdrop, message) {
    const body = backdrop.querySelector('.modal-body');
    if (!body) return;
    let alert = body.querySelector('.modal-error');
    if (!alert) {
        alert = document.createElement('div');
        alert.className = 'modal-error';
        body.prepend(alert);
    }
    alert.textContent = message;
}