/* SLIDER.JS — home banner: auto-advances every 5 seconds, with dots, arrows, swipe and keyboard.
   Pauses on hover/focus and while the tab is hidden. No autoplay for users who prefer reduced motion. */
(function () {
    'use strict';
    var root = document.getElementById('bannerSlider');
    if (!root) return;
    var slides = [].slice.call(root.querySelectorAll('.banner-slide'));
    var dots = [].slice.call(root.querySelectorAll('.banner-dot'));
    var DELAY = 5000, index = 0, timer = null, hovering = false, focused = false;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function show(n) {
        index = (n + slides.length) % slides.length;
        slides.forEach(function (s, k) {
            s.classList.toggle('active', k === index);
            s.setAttribute('aria-hidden', k === index ? 'false' : 'true');
            [].forEach.call(s.querySelectorAll('a, button'), function (el) { el.tabIndex = k === index ? 0 : -1; });
        });
        dots.forEach(function (d, k) { d.setAttribute('aria-selected', k === index ? 'true' : 'false'); });
        schedule();
    }
    function stop() {
        clearTimeout(timer);
        dots.forEach(function (d) { d.classList.remove('run'); });
    }
    function schedule() {
        stop();
        if (reduce || hovering || focused || document.hidden) return;
        void root.offsetWidth;                         // restart the progress animation
        dots[index].classList.add('run');
        timer = setTimeout(function () { show(index + 1); }, DELAY);
    }

    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    var prev = root.querySelector('.banner-arrow.prev'), next = root.querySelector('.banner-arrow.next');
    if (prev) prev.addEventListener('click', function () { show(index - 1); });
    if (next) next.addEventListener('click', function () { show(index + 1); });

    root.addEventListener('mouseenter', function () { hovering = true; stop(); });
    root.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    root.addEventListener('focusin', function () { focused = true; stop(); });
    root.addEventListener('focusout', function () { focused = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);

    root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
    });
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });

    show(0);
})();
