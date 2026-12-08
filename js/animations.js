/* ANIMATIONS.JS — dynamic effects: scroll progress, sprinkles, typed text, 3D tilt, ripple,
   fly-to-cart + confetti, reveal variants, page transitions. Respects prefers-reduced-motion. */
(function () {
    'use strict';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var COLORS = ['#c8503a', '#f5a623', '#e8705a', '#ffd9a8', '#a33e2b', '#ffffff'];

    /* 1. scroll progress bar */
    var bar = document.createElement('div');
    bar.id = 'scrollProgress';
    document.body.appendChild(bar);
    function progress() {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
    }
    window.addEventListener('scroll', function () { requestAnimationFrame(progress); }, { passive: true });
    progress();

    if (reduce) return;   // everything below is motion

    /* 2. reveal variants: alternate how cards enter */
    var variants = ['', 'zoom', 'left', 'right', 'flip'];
    document.querySelectorAll('.why-card, .occ-card, .stat-item, .cat-tile, .featured-card').forEach(function (el, i) {
        if (!el.dataset.anim) el.dataset.anim = variants[(i % 4) + 1];
    });
    document.querySelectorAll('.section-header').forEach(function (el) { el.dataset.anim = 'flip'; });

    /* 3. sprinkles canvas (hero + page heroes) */
    function sprinkles(host, count, light) {
        if (!host) return;
        var c = document.createElement('canvas');
        c.className = 'sprinkle-canvas';
        host.insertBefore(c, host.firstChild);
        var ctx = c.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], running = true;
        function size() { W = host.clientWidth; H = host.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
        size(); window.addEventListener('resize', size);
        var pal = light ? ['#ffffff', '#ffe2a8', '#fff2d6', '#ffd0c4'] : COLORS.slice(0, 5);
        for (var i = 0; i < count; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, w: 4 + Math.random() * 4, h: 11 + Math.random() * 9, a: Math.random() * 6.28, va: (Math.random() - .5) * .04, vy: .25 + Math.random() * .6, ph: Math.random() * 6.28, col: pal[i % pal.length] });
        function frame() {
            if (running) {
                ctx.clearRect(0, 0, W, H);
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.y += p.vy; p.a += p.va; p.ph += .02;
                    var x = p.x + Math.sin(p.ph) * 14;
                    if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
                    ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.a); ctx.globalAlpha = light ? .55 : .5; ctx.fillStyle = p.col;
                    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 3); else ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h);
                    ctx.fill(); ctx.restore();
                }
            }
            requestAnimationFrame(frame);
        }
        new IntersectionObserver(function (en) { running = en[0].isIntersecting && !document.hidden; }).observe(host);
        document.addEventListener('visibilitychange', function () { running = !document.hidden; });
        frame();
    }
    sprinkles(document.querySelector('.hero'), 46, false);
    sprinkles(document.querySelector('.page-hero'), 24, true);

    /* 4. typed rotating words in the hero */
    var tw = document.getElementById('typedWord');
    if (tw) {
        var words = (tw.dataset.words || '').split(','), wi = 0, ci = 0, del = false;
        (function tick() {
            var w = words[wi];
            tw.textContent = w.slice(0, ci);
            var t = del ? 38 : 85;
            if (!del && ci === w.length) { del = true; t = 1400; }
            else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; t = 350; }
            ci += del ? -1 : 1;
            setTimeout(tick, t);
        })();
    }

    /* 5. hero parallax (mouse) */
    var hero = document.querySelector('.hero'), hv = document.querySelector('.hero-visual');
    if (hero && hv && finePointer) {
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            var dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
            hv.style.transform = 'perspective(900px) rotateY(' + (dx * 10) + 'deg) rotateX(' + (-dy * 8) + 'deg) translate(' + (dx * 12) + 'px,' + (dy * 8) + 'px)';
        });
        hero.addEventListener('pointerleave', function () { hv.style.transform = ''; });
    }

    /* 6. 3D tilt on cards (event delegation, rAF throttled) */
    if (finePointer) {
        var tiltSel = '.menu-card, .featured-card, .cat-tile, .why-card, .occ-card';
        var active = null, raf = 0;
        document.addEventListener('pointermove', function (e) {
            var el = e.target.closest ? e.target.closest(tiltSel) : null;
            if (active && active !== el) { active.style.transform = ''; active = null; }
            if (!el) return;
            active = el;
            if (raf) return;
            raf = requestAnimationFrame(function () {
                raf = 0;
                if (!active) return;
                var r = active.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
                active.style.transform = 'perspective(900px) rotateX(' + (-py * 7) + 'deg) rotateY(' + (px * 9) + 'deg) translateY(-6px)';
            });
        });
        document.addEventListener('pointerleave', function () { if (active) { active.style.transform = ''; active = null; } });
    }

    /* 7. button ripple */
    document.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.btn-primary, .btn-outline, .btn-white, .btn-add, .quick-add, .filter-btn, .menu-subchip') : null;
        if (!b) return;
        var r = b.getBoundingClientRect(), s = document.createElement('span');
        s.className = 'ripple'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
        b.appendChild(s); setTimeout(function () { s.remove(); }, 700);
    });

    /* 8. fly-to-cart + confetti when something is added */
    function confetti(x, y) {
        for (var i = 0; i < 16; i++) {
            var p = document.createElement('i');
            p.className = 'confetti-bit';
            p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = COLORS[i % COLORS.length];
            document.body.appendChild(p);
            var ang = Math.random() * 6.28, d = 50 + Math.random() * 80;
            p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
                       { transform: 'translate(' + Math.cos(ang) * d + 'px,' + (Math.sin(ang) * d - 30) + 'px) rotate(' + (Math.random() * 720) + 'deg)', opacity: 0 }],
                      { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = function () { this.effect.target.remove(); };
        }
    }
    function flyToCart(e) {
        var cart = document.querySelector('.nav-cart');
        if (!cart) return;
        cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump');
        var target = e && (e.currentTarget && e.currentTarget.nodeType === 1 ? e.currentTarget : e.target);
        if (!target || !target.closest) return;
        var card = target.closest('.menu-card, .featured-card');
        var img = card ? card.querySelector('.dish-image img') : null;
        var from = (img || target).getBoundingClientRect(), to = cart.getBoundingClientRect();
        confetti(e.clientX || from.left + from.width / 2, e.clientY || from.top + from.height / 2);
        var fly = document.createElement(img ? 'img' : 'div');
        if (img) fly.src = img.currentSrc || img.src; else fly.style.background = 'var(--grad)';
        fly.className = 'fly-item';
        var size = img ? 110 : 40;
        fly.style.width = fly.style.height = size + 'px';
        fly.style.left = (from.left + from.width / 2 - size / 2) + 'px';
        fly.style.top = (from.top + from.height / 2 - size / 2) + 'px';
        document.body.appendChild(fly);
        var dx = (to.left + to.width / 2) - (from.left + from.width / 2), dy = (to.top + to.height / 2) - (from.top + from.height / 2);
        fly.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
                     { transform: 'translate(' + dx * .55 + 'px,' + (dy * .55 - 90) + 'px) scale(.7) rotate(120deg)', opacity: .95, offset: .45 },
                     { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.1) rotate(300deg)', opacity: .2 }],
                    { duration: 850, easing: 'cubic-bezier(.45,.05,.55,.95)' }).onfinish = function () { fly.remove(); };
    }
    if (typeof window.addToCart === 'function') {
        var original = window.addToCart;
        window.addToCart = function (name, price, event, qty) {
            var out = original.apply(this, arguments);
            try { flyToCart(event); } catch (err) { /* animation is optional */ }
            return out;
        };
    }
    var badge = document.getElementById('cartCount');
    if (badge && window.MutationObserver) {
        new MutationObserver(function () { badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop'); })
            .observe(badge, { childList: true, characterData: true, subtree: true });
    }

    /* 9. smooth page transitions between pages */
    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:|javascript:|upi:)/i.test(href)) return;
        if (/^menu\.html/.test(href) && /menu\.html$/i.test(location.pathname)) return;   // filtered in place
        e.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(function () { location.href = href; }, 220);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
})();
