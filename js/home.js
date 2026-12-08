/* HOME.JS — animated stat counters only.
   Cart + nav + toast logic lives in cart.js / main.js. */

function animateValue(el, start, end, duration, isDecimal) {
    if (!el) return;
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            el.textContent = isDecimal ? end.toFixed(1) : end.toLocaleString('en-IN') + '+';
            clearInterval(timer);
        } else {
            el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString('en-IN') + '+';
        }
    }, 16);
}

document.addEventListener('DOMContentLoaded', function () {
    const stats = [
        { el: document.getElementById('happyCustomers'), target: 5000, decimal: false },
        { el: document.getElementById('varietiesNum'), target: 240, decimal: false },
        { el: document.getElementById('yearsNum'), target: 10, decimal: false },
        { el: document.getElementById('ratingNum'), target: 4.9, decimal: true }
    ];

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                stats.forEach(s => {
                    if (s.el === entry.target || entry.target.contains(s.el)) {
                        animateValue(s.el, 0, s.target, 1600, s.decimal);
                    }
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    const stripEl = document.querySelector('.stats-strip');
    if (stripEl) observer.observe(stripEl);
});
