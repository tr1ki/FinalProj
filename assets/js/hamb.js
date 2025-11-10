const cartDrawer = document.getElementById('cart-drawer');
const burgerMenu = document.querySelector('.burger-menu');
const openCartButton = document.querySelector('.open-cart-button');

let wasBurgerOpen = false;

// ---------------------
// Функции управления корзиной
// ---------------------
function openCart() {
    // запоминаем состояние бургера
    wasBurgerOpen = burgerMenu.classList.contains('open');

    // закрываем бургер, если был открыт
    if (wasBurgerOpen) burgerMenu.classList.remove('open');

    // открываем корзину
    cartDrawer.classList.add('open');
    cartDrawer.removeAttribute('aria-hidden');
    cartDrawer.removeAttribute('inert');
}

function closeCart() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartDrawer.setAttribute('inert', 'true');

    // возвращаем бургер, если был открыт
    if (wasBurgerOpen) {
        burgerMenu.classList.add('open');
        wasBurgerOpen = false;
    }
}

// ---------------------
// События
// ---------------------

// Кнопка открытия корзины
openCartButton.addEventListener('click', openCart);

// Делегирование для кнопок закрытия
document.addEventListener('click', e => {
    if (e.target.matches('.cart-close, .continue-button')) {
        closeCart();
    }
});
