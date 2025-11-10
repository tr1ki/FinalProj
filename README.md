# Bobo Pizza – Interactive Pizza Ordering Website

Welcome to **Bobo Pizza**, a fully client-side pizza ordering experience built as a study project. The site combines responsive layout techniques, smooth UI polish, and a handful of JavaScript features to simulate a real pizza delivery flow — from browsing the menu to checking out and managing your profile.

Netlify - https://sparkly-bavarois-419857.netlify.app/
---

## ✨ Highlights

- **Responsive layout** – Flexbox and CSS Grid keep the layout tidy on phones, tablets, and desktops. The header sticks to the top, hides while scrolling down, and reappears when the user scrolls up or opens the burger menu.
- **Light & dark mode** – A themed toggle with persistence; your preference survives page reloads thanks to `localStorage`.
- **Animated burger navigation** – Touch-friendly, full-width menu on mobile. The burger transforms into a close icon, and every action collapses the menu for a neat UX.
- **Interactive rating widget** – Five-star rating that stores the user’s choice (per account) and highlights the selection without jumping the page to the top.
- **Cart and checkout** – Side drawer cart, quantity controls, and a modal checkout form. Checkout auto-fills profile data, validates phone/email, and saves new delivery details back to the profile.
- **Profile page** – Displays account info, delivery details, and a chronological order history. Users can edit their phone/address, which are then reused at checkout.
- **Search and filter** – jQuery-powered search bar with autocomplete and category pills for instant filtering.
- **API integration** – A small Google map API.

---

## 🧭 Project Structure

```
task7-main/
├── assets/
│   ├── css/
│   │   └── style.css                # Global styles, variables, themes, responsive rules
│   ├── js/
│   │   ├── core-auth.js             # Sign up / sign in / logout flows
│   │   ├── core-profile.js          # Profile summary, delivery details, order history
│   │   ├── core-rating.js           # Star rating persistence and accessibility hooks
│   │   ├── core-menu.js             # Menu rendering, cart logic, checkout modal
│   │   ├── core-theme.js            # Theme + burger menu behaviours
│   │   ├── core-utils.js            # Shared helpers (sounds, notifications, sticky header logic)
│   │   └── ...                      # Extra modules: API, validation, gallery, etc.
│   └── picture/                     # Image assets
├── index.html                       # Landing page (hero, rating, gallery)
├── menu.html                        # Menu with filters and cart access
├── contact.html                     # Contact form + embedded map
├── profile.html                     # User account dashboard
└── README.md                        # You are here
```

---

## 🚀 Getting Started

1. Clone or download the repository.
2. Open `index.html` directly in your browser (no build step required).
3. For the best experience, allow `localStorage` in your browser — we rely on it for most state.

---

## 🔐 Key User Flows

### Authentication & Profile
- Create an account via **Sign Up**, sign back in via **Log In**.
- The header updates instantly to show the active user and a **Log Out** button.
- Profile page reveals account info, delivery data, and order history.
- Delivery details can be edited and saved; the checkout form will reuse them next time.

### Shopping & Checkout
- Browse pizzas and drinks, use search/filters to narrow down choices.
- Add items to the cart; quantity controls update totals in real time.
- Cart contents persist across reloads (`localStorage`).
- Checkout modal auto-fills from profile, stays keyboard-friendly, and validates required fields.
- Successful checkout saves the order to history and resets the cart.

### Rating
- Five-star rating widget on the home page.
- Stars highlight instantly; the choice is stored per user (or as `guest`) in `localStorage`.
- Works with keyboard navigation and doesn’t jump the viewport.

### Contact & Extras
- Contact form validates name, email, subject, and phone in Kazakh format (+7 777 083 16 18).
- Embedded Google Maps iframe for the restaurant location.
- Sound effects, subtle animations, and accessible focus states sprinkled throughout.

---

## 🛠️ Tech Stack

- **HTML5** – Semantic markup and accessible structure.
- **CSS3** – Variables, Flexbox, Grid, media queries, dark mode, sticky/fixed UI tricks.
- **Vanilla JavaScript** – Modular-ish scripts for auth, cart, profile, ratings, etc.
- **jQuery** – Still handy for the autocomplete and a few convenience helpers.
- **LocalStorage** – Everything (users, cart, orders, ratings, theme, search history) stays client-side.
---

## 📌 Notes & Assumptions

- No backend is involved; all data lives in the browser. Clearing site data wipes accounts, orders, and settings.
- Because audio cues use the Web Audio API, the first interaction may ask for sound permissions in some browsers.
- Checkout simulation assumes a logged-in user; anonymous visitors are prompted to sign in before placing an order.
- Google Maps iframe uses public embed API.

---

## ❤️ Credits

Built with a lot of CSS variables, JavaScript functions, and pizza cravings by:
- Balakarev Sergey
- Urynbassar Mansur

Enjoy exploring the project!