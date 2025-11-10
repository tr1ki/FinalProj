(function () {
	const STORAGE_PREFIX = 'bobo_rating';

	function safeString(value) {
		return value == null ? '' : String(value);
	}

	function getCurrentUserEmail() {
		if (typeof getCurrentUser === 'function') {
			try {
				const user = getCurrentUser();
				if (user && user.email) {
					return user.email;
				}
			} catch (e) {
				console.warn('Rating widget: failed to read current user', e);
			}
		}
		return null;
	}

	function getStorageKey() {
		const email = getCurrentUserEmail();
		return email ? `${STORAGE_PREFIX}:${email}` : `${STORAGE_PREFIX}:guest`;
	}

	function initializeRatingWidget() {
		const rateContainer = document.querySelector('.rate');
		if (!rateContainer) return;

		const inputs = Array.from(rateContainer.querySelectorAll('input[name="rate"]'));
		const labels = Array.from(rateContainer.querySelectorAll('label[for]'));
		if (!inputs.length || !labels.length) return;

		const feedbackEl = document.querySelector('.rating-feedback');
		const storageKey = getStorageKey();

		let currentValue = 0;

		try {
			const stored = localStorage.getItem(storageKey);
			if (stored) {
				const parsed = parseInt(stored, 10);
				if (!Number.isNaN(parsed)) {
					currentValue = parsed;
				}
			}
		} catch (e) {
			console.warn('Rating widget: failed to read saved rating', e);
		}

		function refreshFeedback(value) {
			if (!feedbackEl) return;
			if (!value) {
				feedbackEl.textContent = 'Tap a star to rate us';
			} else {
				feedbackEl.textContent = `You rated ${value} star${value > 1 ? 's' : ''}`;
			}
		}

		function highlightStars(value) {
			inputs.forEach((input) => {
				input.checked = Number(input.value) === value;
			});
			labels.forEach((label) => {
				const input = findInputById(label.getAttribute('for'));
				const isActive = input && Number(input.value) === value;
				label.setAttribute('aria-checked', isActive ? 'true' : 'false');
			});
			if (value) {
				rateContainer.setAttribute('data-rating', safeString(value));
			} else {
				rateContainer.removeAttribute('data-rating');
			}
			refreshFeedback(value);
		}

		function setRating(value, persist = true) {
			currentValue = value;
			highlightStars(value);
			if (!persist) return;
			try {
				localStorage.setItem(storageKey, safeString(value));
			} catch (e) {
				console.warn('Rating widget: failed to save rating', e);
			}
		}

		function findInputById(id) {
			if (!id) return null;
			return rateContainer.querySelector(`#${CSS.escape(id)}`);
		}

		labels.forEach((label) => {
			label.setAttribute('role', 'radio');
			label.setAttribute('tabindex', '0');

			label.addEventListener('click', (event) => {
				event.preventDefault();
				event.stopPropagation();
				const input = findInputById(label.getAttribute('for'));
				if (input) {
					setRating(Number(input.value) || 0);
				}
			});

			label.addEventListener('keydown', (event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					const input = findInputById(label.getAttribute('for'));
					if (input) {
						setRating(Number(input.value) || 0);
					}
				}
			});
		});

		inputs.forEach((input) => {
			input.setAttribute('aria-hidden', 'true');
			input.addEventListener('click', (event) => {
				event.preventDefault();
				event.stopPropagation();
				setRating(Number(input.value) || 0);
			});
			input.addEventListener('change', () => {
				setRating(Number(input.value) || 0);
			});
		});

		highlightStars(currentValue);

		rateContainer.classList.add('rating-initialized');
	}

	window.initializeRatingWidget = initializeRatingWidget;
	document.addEventListener('DOMContentLoaded', initializeRatingWidget);
})();

