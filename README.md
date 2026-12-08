<<<<<<< HEAD
# 🎂 Sweet Treats Bakery

A modern, fully responsive bakery website with an online menu, shopping cart, multi-method checkout and downloadable bills. Built with pure **HTML, CSS and JavaScript**, with no frameworks, no build step and no dependencies to install.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/status-demo-orange)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Pages](#pages)
4. [Tech Stack](#tech-stack)
5. [Project Structure](#project-structure)
6. [Getting Started](#getting-started)
7. [Configuration](#configuration)
8. [Managing the Menu](#managing-the-menu)
9. [Deploy to GitHub Pages](#deploy-to-github-pages)
10. [Checkout and Payments](#checkout-and-payments)
11. [Accessibility and Performance](#accessibility-and-performance)
12. [Browser Support](#browser-support)
13. [Roadmap](#roadmap)
14. [Contact](#contact)

---

## Overview

Sweet Treats Bakery is a complete storefront for a local bakery. Customers can browse a categorized menu of 240+ items, build a cart, design a custom cake, pay through card, UPI or net banking, and download a bill for every order.

The site runs entirely in the browser. Cart contents and the last order are stored in `localStorage`, so no backend is required to try it out.

## Features

### Shopping experience
- **Auto-playing banner slider** at the top of every page (changes every 5 seconds, with dots, arrows and swipe)
- **Category mega menu** on every page with Cakes, Bento, Theme Cakes, Desserts, Birthday, Anniversary and more
- **Categorized menu** with main categories, sub-category chips, occasion filters, live search, sorting and a *Load more* button
- **Shareable filter links**, for example `menu.html?cat=theme&sub=spiderman`
- **Smart empty states** that offer a custom-cake request when no ready-made item matches
- **Persistent cart** with quantity controls, running totals and a cart badge that syncs across browser tabs

### Ordering and checkout
- **Order Now form** with live price preview that continues straight into checkout
- **Custom Cake designer** with flavour, size and dietary options, a price estimator and a reference-image preview
- **Delivery or pickup** with address validation and date rules based on the local time zone
- **Promo code support** (`SWEET10`, 10% off a first order)
- **Free delivery** over a configurable amount
- **Three payment methods:** Card, UPI with a generated QR code, and Net Banking
- **Downloadable bill (PDF)** after every successful payment, with an HTML fallback when offline

### Interface
- Responsive layout for mobile, tablet and desktop
- Animated mega menu, scroll-reveal effects, 3D card tilt, fly-to-cart with confetti, typed hero text, button ripples and page transitions
- Animations switch off automatically for users who prefer reduced motion

### Customer engagement
- FAQ with search and accordion answers
- Review submission with star ratings
- Contact form with WhatsApp shortcut and animated statistics

## Pages

| Page | File | Purpose |
|------|------|---------|
| Home | `home.html` | Hero, category tiles, popular themes, occasions, featured items |
| About Us | `about.html` | Story, values and team |
| Our Menu | `menu.html` | Full categorized catalogue with filters |
| Order Now | `order.html` | Quick order form that continues to checkout |
| Custom Cake | `custom-cake.html` | Design-your-own cake request |
| Contact | `contact.html` | Contact details and message form |
| FAQ & Reviews | `faq.html` | Questions, answers and customer reviews |

`index.html` simply redirects to `home.html`.

## Tech Stack

- **HTML5** for semantic page structure
- **CSS3** with custom properties, Grid, Flexbox and keyframe animations
- **Vanilla JavaScript (ES6+)** with no frameworks or build tools
- **Font Awesome** for icons and **Google Fonts** for typography
- Two small libraries loaded on demand for the QR code and the PDF bill

## Project Structure

```
sweet-treats-bakery/
├── README.md
├── .gitignore
├── index.html            # redirects to home.html
├── home.html
├── about.html
├── menu.html
├── order.html
├── custom-cake.html
├── contact.html
├── faq.html
├── css/
│   ├── Root.css          # design tokens, navbar, buttons, footer
│   ├── extras.css        # shared components, toasts, checkout styles
│   ├── megamenu.css      # category bar and mega menu
│   ├── slider.css        # banner slider
│   ├── footer.css        # footer theme
│   ├── animations.css    # motion and effects
│   └── home.css, menu.css, order.css, about.css,
│       custom-cake.css, contact.css, faq.css
└── js/
    ├── cart.js           # cart, checkout, payments, bill download
    ├── main.js           # navigation, reveal-on-scroll, toasts
    ├── megamenu.js       # category bar and dropdown panels
    ├── slider.js         # banner slider on every page (auto-plays every 5 seconds)
    ├── nav-data.js       # menu structure used by the mega menu
    ├── menu.js           # filters, search, sort, load more
    ├── animations.js     # dynamic effects
    └── home.js, order.js, custom-cake.js,
        contact.js, faq.js, about.js
```

## Getting Started

No installation is needed.

**Option 1: open directly**
1. Download or clone the project.
2. Open `home.html` (or `index.html`) in any modern browser.

**Option 2: run a local server (recommended)**

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. Any static server works, including the VS Code *Live Server* extension.

> An internet connection is needed for product photos, icons, fonts, the UPI QR code and the PDF bill. All of these are loaded from remote hosts.

## Configuration

Business details are defined at the top of `js/cart.js`:

```js
const BAKERY_NAME = 'Sweet Treats Bakery';
const BAKERY_PHONE = '+91 91501 75978';
const UPI_ID = 'sweettreats@upi';      // replace with your real UPI ID
```

Other values in the same file:

| Setting | Default | Meaning |
|---------|---------|---------|
| `DELIVERY_FEE` | `49` | Delivery charge in ₹ |
| `FREE_DELIVERY_OVER` | `999` | Cart value that unlocks free delivery |
| `PROMO_CODE` | `SWEET10` | Promo code text |
| `PROMO_PERCENT` | `10` | Discount percentage |
| `MAX_QTY` | `99` | Maximum quantity per item |

Update the phone number, email and address in the footer of each HTML page to match your business.

## Managing the Menu

Each menu item is a card inside `menu.html`:

```html
<article class="menu-card reveal"
         data-cat="cakes"
         data-name="chocolate truffle cake"
         data-price="799"
         data-tags="cakes chocolate-cakes bestsellers occ-birthday-cakes">
  <!-- image, name, description, price and Add button -->
</article>
```

| Attribute | Purpose |
|-----------|---------|
| `data-cat` | Main category: `cakes`, `bento`, `theme`, `desserts` or `beverages` |
| `data-tags` | Space-separated sub-categories and occasions used by the filters |
| `data-price` | Price in ₹, used for sorting |
| `data-name` | Lowercase name, used for search and sorting |

To change the dropdown menu, edit `js/nav-data.js`. Menu links follow the pattern `menu.html?cat=<category>&sub=<sub-category>` or `menu.html?occ=<occasion>`.

If a photo fails to load, its card is removed automatically so the page never shows a broken image.

## Deploy to GitHub Pages

1. Push the project to a GitHub repository.
2. Open **Settings → Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, select `main` and the `/ (root)` folder, then save.
4. Your site goes live at `https://<your-username>.github.io/<repository-name>/`.

## Checkout and Payments

| Method | How it works |
|--------|--------------|
| **Card** | Validates the card number (Luhn check), expiry and CVC |
| **UPI** | Generates a QR code containing the amount and order ID, plus an *Open UPI app* link for phones |
| **Net Banking** | Lets the customer choose from ten major banks |

After payment, the success screen offers **Download Bill (PDF)** with the order number, items, discount, delivery, total and payment details.

> ### ⚠️ Demo mode
> This project has **no payment server**. No real money is charged, and UPI and net-banking payments are not verified automatically. For live payments, integrate a payment gateway (such as Razorpay or Stripe) with a backend that confirms each transaction. Never collect real card details on a static site.

## Accessibility and Performance

- Labels linked to every form input, and keyboard-operable navigation and cart controls
- Visible focus outlines and ARIA attributes on menus and dialogs
- `prefers-reduced-motion` support that disables animations
- Lazy-loaded images and a paginated menu (24 items at a time)
- Content stays visible if JavaScript is disabled

## Browser Support

Latest versions of Chrome, Edge, Firefox and Safari, on desktop and mobile.

## Roadmap

- [ ] Backend and database for orders and customer accounts
- [ ] Real payment gateway integration with server-side verification
- [ ] Order tracking and email or SMS confirmations
- [ ] Admin dashboard for managing menu items and prices
- [ ] Self-hosted product photography

## Contact

**Sweet Treats Bakery**
📞 +91 91501 75978
✉️ hello@sweettreats.in
📍 Koramangala, Bengaluru

---

<p align="center">Made with ❤️ and a lot of sugar</p>
=======
# Sweet_Treats_Bakery
>>>>>>> origin/main
