// ===============================
// core-profile.js (реализация через BoboProfile)
// ===============================

(function() {
    const ORDER_HISTORY_KEY = 'bobo_order_history';
    const USERS_KEY = 'bobo_auth_users';
    const CURRENT_USER_KEY = 'bobo_current_user';

    const BoboProfile = {
        // -------------------------------
        // Получить всех пользователей
        // -------------------------------
        getUsers() {
            try {
                const users = localStorage.getItem(USERS_KEY);
                return users ? JSON.parse(users) : {};
            } catch {
                return {};
            }
        },

        // -------------------------------
        // Сохранить всех пользователей
        // -------------------------------
        saveUsers(users) {
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
        },

        // -------------------------------
        // Получить текущего пользователя
        // -------------------------------
        getCurrentUser() {
            try {
                const raw = localStorage.getItem(CURRENT_USER_KEY);
                if (!raw) return null;
                const users = this.getUsers();

                // Если просто email
                if (typeof raw === 'string' && users[raw]) return users[raw];

                // Если хранится объект
                let parsed = null;
                try { parsed = JSON.parse(raw); } catch {}
                if (parsed && parsed.email && users[parsed.email]) return users[parsed.email];

                return null;
            } catch {
                return null;
            }
        },

        // -------------------------------
        // Получить историю заказов
        // -------------------------------
        getOrderHistory() {
            try {
                const orders = localStorage.getItem(ORDER_HISTORY_KEY);
                return orders ? JSON.parse(orders) : [];
            } catch {
                return [];
            }
        },

        // -------------------------------
        // Сохранить детали доставки
        // -------------------------------
        saveDeliveryDetails() {
            const currentUser = this.getCurrentUser();
            if (!currentUser) return;

            const phoneInput = document.getElementById('delivery-phone');
            const addrInput = document.getElementById('delivery-address');
            if (!phoneInput || !addrInput) return;

            let phone = phoneInput.value.trim();
            const address = addrInput.value.trim();

            phoneInput.classList.remove('input-error');

            if (typeof formatKzPhone === 'function') {
                phone = formatKzPhone(phone);
                phoneInput.value = phone;
            }

            const phonePattern = /^\+7 \d{3} \d{3} \d{2} \d{2}$/;

            if (!phonePattern.test(phone)) {
                phoneInput.classList.add('input-error');
                if (typeof showNotification === 'function') {
                    showNotification('Phone must follow +7 777 083 16 18 format', 'error');
                } else {
                    alert('Phone must follow +7 777 083 16 18 format');
                }
                phoneInput.focus();
                return;
            }

            const users = this.getUsers();
            users[currentUser.email] = { ...users[currentUser.email], phone, address };
            this.saveUsers(users);

            // Обновляем view
            const phoneSpan = document.getElementById('profile-phone');
            const addrSpan = document.getElementById('profile-address');
            if (phoneSpan) phoneSpan.textContent = phone || '—';
            if (addrSpan) addrSpan.textContent = address || '—';

            if (typeof showNotification === 'function') {
                showNotification('Delivery details saved', 'success');
            } else {
                alert('Delivery details saved');
            }
        },

        // -------------------------------
        // Загрузка профиля
        // -------------------------------
        loadProfile() {
            const currentUser = this.getCurrentUser();
            const loadingEl = document.getElementById('profile-loading');
            const errorEl = document.getElementById('profile-error');
            const dataEl = document.getElementById('profile-data');

            if (!currentUser) {
                if (loadingEl) loadingEl.style.display = 'none';
                if (errorEl) {
                    errorEl.style.display = 'block';
                    errorEl.textContent = 'You must be logged in to view your profile. Redirecting...';
                }
                setTimeout(() => window.location.href = 'index.html', 2000);
                return;
            }

            if (loadingEl) loadingEl.style.display = 'none';
            if (dataEl) dataEl.style.display = 'block';

            // Заполняем информацию о пользователе
            const nameEl = document.getElementById('profile-name');
            const emailEl = document.getElementById('profile-email');
            const dateEl = document.getElementById('profile-date');
            const phoneSpan = document.getElementById('profile-phone');
            const addrSpan = document.getElementById('profile-address');
            const phoneInput = document.getElementById('delivery-phone');
            const addrInput = document.getElementById('delivery-address');

            if (nameEl) nameEl.textContent = currentUser.name || '—';
            if (emailEl) emailEl.textContent = currentUser.email || '—';
            if (dateEl) {
                const createdAt = currentUser.createdAt || Date.now();
                dateEl.textContent = new Date(createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
            }
            let formattedPhone = currentUser.phone || '';
            if (formattedPhone && typeof formatKzPhone === 'function') {
                const normalized = formatKzPhone(formattedPhone);
                if (normalized !== formattedPhone) {
                    const users = this.getUsers();
                    users[currentUser.email] = { ...users[currentUser.email], phone: normalized };
                    this.saveUsers(users);
                    formattedPhone = normalized;
                } else {
                    formattedPhone = normalized;
                }
            }
            if (phoneSpan) phoneSpan.textContent = formattedPhone || '—';
            if (addrSpan) addrSpan.textContent = currentUser.address || '—';
            if (phoneInput) phoneInput.value = formattedPhone || '';
            if (addrInput) addrInput.value = currentUser.address || '';
            if (phoneInput && typeof maskKzPhoneInput === 'function') {
                maskKzPhoneInput(phoneInput);
            }

            // Подключаем кнопку сохранения
            const saveBtn = document.getElementById('save-delivery');
            if (saveBtn) saveBtn.addEventListener('click', this.saveDeliveryDetails.bind(this));

            // Загружаем историю заказов
            this.loadUserOrders(currentUser.email);
        },

        // -------------------------------
        // Загрузка истории заказов
        // -------------------------------
        loadUserOrders(userEmail) {
            const orders = this.getOrderHistory();
            const userOrders = orders.filter(order => order.email?.trim() === userEmail?.trim());
            const contentEl = document.getElementById('order-history-content');

            if (!contentEl) return;

            if (userOrders.length === 0) {
                contentEl.innerHTML = '<p>No orders yet. Start ordering from our <a href="menu.html">menu</a>!</p>';
                return;
            }

            let html = '<div class="cards-container" style="flex-direction: column; gap: 1rem;">';
            userOrders.reverse().forEach(order => {
                const date = new Date(order.timestamp).toLocaleDateString();
                const time = new Date(order.timestamp).toLocaleTimeString();
                html += `
                <div class="order-card">
                    <div class="order-header">
                        <h4>Order #${order.id} <span class="order-total">$${order.total.toFixed(2)}</span></h4>
                        <p class="order-date">${date} at ${time}</p>
                    </div>
                    <div class="order-items">
                        <strong>Items:</strong>
                        <ul>
                            ${order.items.map(item => `<li>${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
                        </ul>
                    </div>
                    <hr>
                    <p><strong>Address:</strong> ${order.address}</p>
                    <p><strong>Phone:</strong> ${order.phone}</p>
                    <p><strong>Payment:</strong> ${order.payment}</p>
                    </div>
                `;
            });
            html += '</div>';
            contentEl.innerHTML = html;
        }
    };

    // Назначаем глобально
    window.BoboProfile = BoboProfile;

    // Автоинициализация после DOM
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('profile-content')) {
            BoboProfile.loadProfile();
        }
    });

})();
