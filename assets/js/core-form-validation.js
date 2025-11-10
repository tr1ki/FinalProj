// Complete form validation for contact form

const SEARCH_HISTORY_KEY = 'bobo_search_history';

// Validate contact form
function validateContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Clear previous errors
        clearFormErrors();
        
        const errors = [];
        
        // Validate name
        if (!name) {
            errors.push({ field: 'name', message: 'Name is required' });
        } else if (name.length < 2) {
            errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
        }
        
        // Validate email
        if (!email) {
            errors.push({ field: 'email', message: 'Email is required' });
        } else if (!isValidEmail(email)) {
            errors.push({ field: 'email', message: 'Invalid email format' });
        }
        
        // Validate phone
        if (!phone) {
            errors.push({ field: 'phone', message: 'Phone number is required' });
        } else if (!/^\+7 \d{3} \d{3} \d{2} \d{2}$/.test(phone)) {
            errors.push({ field: 'phone', message: 'Phone must match format: +7 777 083 16 18' });
        }
        
        // Validate subject
        if (!subject) {
            errors.push({ field: 'subject', message: 'Subject is required' });
        }
        
        // Validate message
        if (!message) {
            errors.push({ field: 'message', message: 'Message is required' });
        } else if (message.length < 10) {
            errors.push({ field: 'message', message: 'Message must be at least 10 characters' });
        }
        
        // Display errors
        if (errors.length > 0) {
            displayFormErrors(errors);
            return;
        }
        
        // Form is valid - show success
        showNotification('Message sent successfully! We will get back to you soon.', 'success');
        form.reset();
        clearFormErrors();
    });
}

// Display form errors
function displayFormErrors(errors) {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    // Show general error message
    let errorContainer = form.querySelector('.form-error-container');
    if (!errorContainer) {
        errorContainer = document.createElement('div');
        errorContainer.className = 'form-error-container';
        form.insertBefore(errorContainer, form.firstChild);
    }
    
    const errorMessages = errors.map(e => e.message).join(' • ');
    errorContainer.innerHTML = `<div class="form-error">${errorMessages}</div>`;
    
    // Highlight error fields
    errors.forEach(error => {
        const field = document.getElementById(error.field);
        if (field) {
            field.classList.add('input-error');
        }
    });
}

// Clear form errors
function clearFormErrors() {
    const form = document.querySelector('.contact-form');
    if (!form) return;
    
    // Remove error container
    const errorContainer = form.querySelector('.form-error-container');
    if (errorContainer) {
        errorContainer.remove();
    }
    
    // Remove error classes
    form.querySelectorAll('.input-error').forEach(field => {
        field.classList.remove('input-error');
    });
}

// Save search history to local storage
function saveSearchHistory(searchTerm) {
    if (!searchTerm || searchTerm.trim().length === 0) return;
    
    try {
        const history = getSearchHistory();
        const term = searchTerm.trim().toLowerCase();
        
        // Remove if already exists
        const index = history.indexOf(term);
        if (index > -1) {
            history.splice(index, 1);
        }
        
        // Add to beginning
        history.unshift(term);
        
        // Keep only last 10 searches
        if (history.length > 10) {
            history.pop();
        }
        
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
        console.error('Failed to save search history:', e);
    }
}

// Get search history from local storage
function getSearchHistory() {
    try {
        const history = localStorage.getItem(SEARCH_HISTORY_KEY);
        return history ? JSON.parse(history) : [];
    } catch {
        return [];
    }
}

// Initialize form validation
function initializeFormValidation() {
    validateContactForm();
}

