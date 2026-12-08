/* ============================================
   MAIN.JS — Global site behavior shared by every
   page: nav toggle, scroll effects, toast system,
   newsletter, back-to-top, min-date on date inputs.
   Cart logic lives ONLY in cart.js.
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    // Navbar scroll shrink
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function () {
        if (!navbar) return;
        if (window.scrollY > 55) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        const backToTop = document.getElementById('backToTop');
        if (backToTop) {
            if (window.scrollY > 500) backToTop.classList.add('show');
            else backToTop.classList.remove('show');
        }
    });

    // Close mobile menu on outside click
    document.addEventListener('click', function (event) {
        const navLinks = document.getElementById('navLinks');
        const hamburger = document.querySelector('.hamburger');
        if (navLinks && navLinks.classList.contains('open') &&
            !navLinks.contains(event.target) &&
            hamburger && !hamburger.contains(event.target)) {
            navLinks.classList.remove('open');
        }
    });

    // Set minimum date on all date inputs to today
    const today = (typeof localISODate === 'function') ? localISODate() : new Date().toISOString().split('T')[0];
    document.querySelectorAll('input[type="date"]').forEach(input => {
        input.min = today;
    });

    // Keyboard access: the cart icon, logo and hamburger are <div role="button">,
    // which are not focusable by default. Make them tabbable and Enter/Space-activated.
    document.querySelectorAll('[role="button"]').forEach(el => {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
        });
    });

    // Fade-in on scroll for elements with .reveal
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => entry.target.classList.add('visible'), i * 80);
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        revealEls.forEach(el => revealObserver.observe(el));
    }
});

function toggleMenu() {
    const nav = document.getElementById('navLinks');
    if (!nav) return;
    const open = nav.classList.toggle('open');
    const burger = document.querySelector('.hamburger');
    if (burger) burger.setAttribute('aria-expanded', String(open));
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message, type = '') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast show ' + type;

    clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function subscribeNewsletter() {
    const input = document.getElementById('newsletterEmail');
    if (!input) return;
    const email = input.value.trim();

    if (!email || !isValidEmail(email)) {
        showToast('⚠️ Please enter a valid email address!', 'error');
        return;
    }

    showToast('🎉 Subscribed! Welcome to the Sweet Treats family!', 'success');
    input.value = '';
}


/* If a photo can't load, drop that card (or hide the picture) instead of showing a placeholder. */
function removeBrokenImage(img) {
    img.onerror = null;
    const card = img.closest('.menu-card, .featured-card');
    if (card) {
        card.remove();
        if (typeof refreshMenuCounts === 'function') refreshMenuCounts();
    } else {
        img.style.display = 'none';
    }
}
