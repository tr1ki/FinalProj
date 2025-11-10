// Initialize all vanilla JS features

function initializeApp() {
    console.log('🍕 Initializing Bobo Pizza Interactive Features...');
	initializeTheme && initializeTheme();
	typeof initializeStickyHeaderScroll === 'function' && initializeStickyHeaderScroll();
	typeof initializeGallery === 'function' && initializeGallery();
	typeof initializeMenuFilter === 'function' && initializeMenuFilter();
	typeof processMenuItems === 'function' && processMenuItems();
	typeof attachPhoneMask === 'function' && attachPhoneMask();
	typeof initializeAuth === 'function' && initializeAuth();
	typeof initializeFormValidation === 'function' && initializeFormValidation();
	typeof initializeApiIntegration === 'function' && initializeApiIntegration();
	typeof initializeProfile === 'function' && initializeProfile();
	typeof initializeRatingWidget === 'function' && initializeRatingWidget();
	typeof updateGreetingFromUser === 'function' && updateGreetingFromUser();

	const themeToggle = document.querySelector('.theme-toggle');
	themeToggle && themeToggle.addEventListener('click', toggleTheme);
	const timeButton = document.querySelector('.time-button');
	timeButton && timeButton.addEventListener('click', handleTimeButtonClick);
	const resetButton = document.querySelector('.reset-button');
	resetButton && resetButton.addEventListener('click', handleResetButtonClick);
    document.addEventListener('keydown', handleKeyboardNavigation);
    wireOrderButtons();

    console.log('✅ Bobo Pizza Interactive Features Initialized!');
}

document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', initializeApp)
    : initializeApp();


