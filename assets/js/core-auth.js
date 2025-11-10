// Authentication system with local storage

const AUTH_KEY = 'bobo_auth_users';
const CURRENT_USER_KEY = 'bobo_current_user';

// Get all users from local storage
function getUsers() {
    try {
        const users = localStorage.getItem(AUTH_KEY);
        return users ? JSON.parse(users) : {};
    } catch {
        return {};
    }
}

// Save users to local storage
function saveUsers(users) {
    try {
        localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    } catch (e) {
        console.error('Failed to save users:', e);
    }
}

// Get current logged-in user
function getCurrentUser() {
    try {
        const user = localStorage.getItem(CURRENT_USER_KEY);
        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

// Set current logged-in user
function setCurrentUser(user) {
    try {
        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(CURRENT_USER_KEY);
        }
    } catch (e) {
        console.error('Failed to set current user:', e);
    }
}

// Sign up new user
function signUp(name, email, password) {
    const users = getUsers();
    
    // Check if email already exists
    if (users[email]) {
        return { success: false, message: 'Email already registered' };
    }
    
    // Validate password
    if (password.length < 8) {
        return { success: false, message: 'Password must be at least 8 characters' };
    }
    
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
        return { success: false, message: 'Password must contain uppercase, lowercase, and number' };
    }
    
    // Create new user
    const user = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password, // In production, this should be hashed
        createdAt: new Date().toISOString()
    };
    
    users[email] = user;
    saveUsers(users);
    
    // Auto-login after signup
    setCurrentUser({ name: user.name, email: user.email });
    
    return { success: true, user: { name: user.name, email: user.email } };
}

// Sign in user
function signIn(email, password) {
    const users = getUsers();
    const user = users[email.toLowerCase()];
    
    if (!user) {
        return { success: false, message: 'Email not found' };
    }
    
    if (user.password !== password) {
        return { success: false, message: 'Incorrect password' };
    }
    
    setCurrentUser({ name: user.name, email: user.email });
    return { success: true, user: { name: user.name, email: user.email } };
}

// Sign out user
function signOut() {
    setCurrentUser(null);
    return { success: true };
}

// Check if user is logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Update navigation based on auth state
function updateAuthNavigation() {
    const currentUser = getCurrentUser();
    const authButtons = document.querySelectorAll('.auth-button');
    const profileLink = document.querySelector('.profile-link');
    
    if (currentUser) {
        // User is logged in
        authButtons.forEach(btn => {
            if (btn.classList.contains('login-btn')) {
                btn.style.display = 'none';
            }
            if (btn.classList.contains('signup-btn')) {
                btn.style.display = 'none';
            }
            if (btn.classList.contains('logout-btn')) {
                btn.style.display = 'inline-block';
            }
        });
        
        if (profileLink) {
            profileLink.style.display = 'inline-block';
            profileLink.textContent = `👤 ${currentUser.name}`;
        }
    } else {
        // User is not logged in
        authButtons.forEach(btn => {
            if (btn.classList.contains('login-btn')) {
                btn.style.display = 'inline-block';
            }
            if (btn.classList.contains('signup-btn')) {
                btn.style.display = 'inline-block';
            }
            if (btn.classList.contains('logout-btn')) {
                btn.style.display = 'none';
            }
        });
        
        if (profileLink) {
            profileLink.style.display = 'none';
        }
    }
}

// Show sign up modal
function showSignUpModal() {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-header">Sign Up</div>
            <div class="modal-body">
                <div id="auth-error" class="modal-error" style="display: none;"></div>
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" class="input" id="signup-name" placeholder="Your full name" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" class="input" id="signup-email" placeholder="your@email.com" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" class="input" id="signup-password" placeholder="Min 8 chars, uppercase, lowercase, number" required>
                    <small style="color: #666; font-size: 0.85rem; display: block; margin-top: 0.25rem;">
                        Must be at least 8 characters with uppercase, lowercase, and number
                    </small>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="signup-cancel">Cancel</button>
                <button class="btn btn-primary" id="signup-submit">Sign Up</button>
            </div>
        </div>`;
    
    document.body.appendChild(backdrop);
    
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
    });
    
    backdrop.querySelector('#signup-cancel').addEventListener('click', () => backdrop.remove());
    
    backdrop.querySelector('#signup-submit').addEventListener('click', () => {
        const name = backdrop.querySelector('#signup-name').value.trim();
        const email = backdrop.querySelector('#signup-email').value.trim();
        const password = backdrop.querySelector('#signup-password').value;
        const errorEl = backdrop.querySelector('#auth-error');
        
        // Clear previous errors
        errorEl.style.display = 'none';
        backdrop.querySelectorAll('.input').forEach(el => el.classList.remove('input-error'));
        
        // Validation
        const errors = [];
        if (!name) {
            errors.push('Name is required');
            backdrop.querySelector('#signup-name').classList.add('input-error');
        }
        
        if (!email) {
            errors.push('Email is required');
            backdrop.querySelector('#signup-email').classList.add('input-error');
        } else if (!isValidEmail(email)) {
            errors.push('Invalid email format');
            backdrop.querySelector('#signup-email').classList.add('input-error');
        }
        
        if (!password) {
            errors.push('Password is required');
            backdrop.querySelector('#signup-password').classList.add('input-error');
        }
        
        if (errors.length) {
            errorEl.textContent = errors.join(' • ');
            errorEl.style.display = 'block';
            return;
        }
        
        // Attempt sign up
        const result = signUp(name, email, password);
        
        if (result.success) {
            showNotification('Account created successfully!', 'success');
            updateAuthNavigation();
            backdrop.remove();
            
            // Redirect to profile if on profile page or stay on current page
            if (window.location.pathname.includes('profile.html')) {
                window.location.reload();
            }
        } else {
            errorEl.textContent = result.message;
            errorEl.style.display = 'block';
        }
    });
}

// Show sign in modal
function showSignInModal() {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-header">Sign In</div>
            <div class="modal-body">
                <div id="auth-error" class="modal-error" style="display: none;"></div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" class="input" id="signin-email" placeholder="your@email.com" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" class="input" id="signin-password" placeholder="Your password" required>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="signin-cancel">Cancel</button>
                <button class="btn btn-primary" id="signin-submit">Sign In</button>
            </div>
        </div>`;
    
    document.body.appendChild(backdrop);
    
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
    });
    
    backdrop.querySelector('#signin-cancel').addEventListener('click', () => backdrop.remove());
    
    backdrop.querySelector('#signin-submit').addEventListener('click', () => {
        const email = backdrop.querySelector('#signin-email').value.trim();
        const password = backdrop.querySelector('#signin-password').value;
        const errorEl = backdrop.querySelector('#auth-error');
        
        // Clear previous errors
        errorEl.style.display = 'none';
        backdrop.querySelectorAll('.input').forEach(el => el.classList.remove('input-error'));
        
        // Validation
        const errors = [];
        if (!email) {
            errors.push('Email is required');
            backdrop.querySelector('#signin-email').classList.add('input-error');
        } else if (!isValidEmail(email)) {
            errors.push('Invalid email format');
            backdrop.querySelector('#signin-email').classList.add('input-error');
        }
        
        if (!password) {
            errors.push('Password is required');
            backdrop.querySelector('#signin-password').classList.add('input-error');
        }
        
        if (errors.length) {
            errorEl.textContent = errors.join(' • ');
            errorEl.style.display = 'block';
            return;
        }
        
        // Attempt sign in
        const result = signIn(email, password);
        
        if (result.success) {
            showNotification(`Welcome back, ${result.user.name}!`, 'success');
            updateAuthNavigation();
            backdrop.remove();
            
            // Redirect to profile page
            window.location.href = 'profile.html';
        } else {
            errorEl.textContent = result.message;
            errorEl.style.display = 'block';
        }
    });
}

// Handle logout
function handleLogout() {
    signOut();
    showNotification('You have been signed out', 'info');
    updateAuthNavigation();
    
    // Redirect away from profile page if on it
    if (window.location.pathname.includes('profile.html')) {
        window.location.href = 'index.html';
    }
}

// Initialize authentication
function initializeAuth() {
    // Update navigation on page load
    updateAuthNavigation();
    
    // Wire up auth buttons
    document.querySelectorAll('.signup-btn').forEach(btn => {
        btn.addEventListener('click', showSignUpModal);
    });
    
    document.querySelectorAll('.login-btn').forEach(btn => {
        btn.addEventListener('click', showSignInModal);
    });
    
    document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', handleLogout);
    });
}

