// Core utilities: sound, simple animations, notifications, validation

function playSound(type) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const sounds = { click: [200, 0.1, 0.3], success: [400, 0.2, 0.5], error: [150, 0.3, 0.8], cart: [300, 0.15, 0.4] };
    const [frequency, duration, volume] = sounds[type] || sounds.click;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.frequency.setValueAtTime(frequency, audioContext.currentTime);
    osc.type = 'sine';
    gain.gain.setValueAtTime(0, audioContext.currentTime);
    gain.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + duration);
}

function animateElement(el, props, duration = 300) {
    if (!el) return;
    el.style.transition = `all ${duration}ms ease`;
    Object.keys(props).forEach(p => (el.style[p] = props[p]));
    setTimeout(() => (el.style.transition = ''), duration);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showNotification(msg, type = 'info') {
	const header = document.querySelector('.header');
	const headerVisible = header && !header.classList.contains('header--hidden');
	const topOffset = header ? (headerVisible ? header.offsetHeight + 16 : 16) : 20;

    const n = document.createElement('div');
    n.className = `notification notification-${type}`;
    n.textContent = msg;
    Object.assign(n.style, {
        position: 'fixed',
        top: `${topOffset}px`,
        right: '20px',
        padding: '1rem 2rem',
        borderRadius: '8px',
        color: 'white',
        fontWeight: 'bold',
        zIndex: '1500',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    const colors = { success: '#4CAF50', error: '#f44336', info: '#2196F3' };
    n.style.backgroundColor = colors[type] || colors.info;
    document.body.appendChild(n);
    setTimeout(() => (n.style.transform = 'translateX(0)'), 100);
    setTimeout(() => {
        n.style.transform = 'translateX(100%)';
        setTimeout(() => n.remove(), 300);
    }, 3000);
}

function initializeStickyHeaderScroll() {
	const header = document.querySelector('.header');
	const nav = document.querySelector('.nav');
	const hamburger = document.querySelector('.hamburger-menu');
	if (!header) return;

	let lastScrollY = window.scrollY || 0;
	let ticking = false;
	const hideThreshold = 120;
	const showThreshold = 40;
	let navActive = false;

	function shouldKeepHeaderVisible() {
		return navActive;
	}

	function update() {
		const currentY = window.scrollY || 0;
		const delta = currentY - lastScrollY;

		if (shouldKeepHeaderVisible()) {
			header.classList.remove('header--hidden');
			lastScrollY = currentY;
			ticking = false;
			return;
		}

		if (currentY < showThreshold || delta < 0) {
			header.classList.remove('header--hidden');
		} else if (currentY > hideThreshold && delta > 2) {
			header.classList.add('header--hidden');
		}

		lastScrollY = currentY;
		ticking = false;
	}

	function onScroll() {
		if (!ticking) {
			window.requestAnimationFrame(update);
			ticking = true;
		}
	}

	window.addEventListener('scroll', onScroll, { passive: true });

	function setNavState(active) {
		navActive = !!active;
		if (active) {
			header.classList.remove('header--hidden');
		}
	}

	if (hamburger) {
		hamburger.addEventListener('click', () => {
			setNavState(hamburger.classList.contains('active'));
		});
	}

	if (nav) {
		nav.querySelectorAll('.nav-link').forEach((link) => {
			link.addEventListener('click', () => setNavState(false));
		});
	}
}



