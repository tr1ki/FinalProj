let isDarkTheme = false;

// Apply saved theme ASAP to avoid flicker and keep pages in sync
(function applySavedThemeEarly() {
	try {
		const saved = localStorage.getItem('theme');
		isDarkTheme = saved === 'dark';
		if (isDarkTheme) {
			document.body.classList.add('dark-theme');
		} else {
			document.body.classList.remove('dark-theme');
		}
	} catch {}
})();

function toggleTheme() {
    const checkbox = document.querySelector('.theme-toggle-checkbox');
    if (!checkbox) return;

    // Toggle based on checkbox state
    isDarkTheme = checkbox.checked;

    playSound('click');

    if (isDarkTheme) {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }

    localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light');
}

function initializeTheme() {
    const checkbox = document.querySelector('.theme-toggle-checkbox');
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        isDarkTheme = true;
        document.body.classList.add('dark-theme');
        if (checkbox) checkbox.checked = true;
    } else {
        isDarkTheme = false;
        document.body.classList.remove('dark-theme');
        if (checkbox) checkbox.checked = false;
    }
}

// Initialize hamburger menu
function initializeHamburgerMenu() {
    const hamburger = document.querySelector('.hamburger-menu');
    const nav = document.querySelector('.nav');
    
    if (hamburger && nav) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            nav.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', hamburger.classList.contains('active') ? 'true' : 'false');
            playSound('click');
        });
        
        // Close menu when clicking on nav links
        nav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                nav.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const checkbox = document.querySelector('.theme-toggle-checkbox');
    if (checkbox) {
        checkbox.addEventListener('change', toggleTheme);
    }
	initializeTheme();
    initializeHamburgerMenu();
});
