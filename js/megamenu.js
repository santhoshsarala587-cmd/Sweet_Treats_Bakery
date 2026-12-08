/* MEGAMENU.JS — Category bar + animated mega menu on every page.
   Data comes from js/nav-data.js (window.NAV_DATA). Links go to menu.html?cat=..&sub=.. */
(function () {
    'use strict';
    var DATA = window.NAV_DATA;
    var navbar = document.querySelector('.navbar');
    if (!DATA || !navbar || document.getElementById('catBar')) return;

    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    var bar = document.createElement('div');
    bar.className = 'cat-bar'; bar.id = 'catBar';
    bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Shop by category');
    var list = document.createElement('ul'); list.className = 'cat-list';
    var layer = document.createElement('div'); layer.className = 'mega-layer';
    var openId = null, closeTimer = null;
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    DATA.items.forEach(function (it) {
        var li = document.createElement('li');
        li.className = 'cat-item'; li.dataset.id = it.id;
        if (!it.groups.length) {
            li.innerHTML = '<a class="cat-btn" href="' + esc(it.href) + '">' + esc(it.label) + '</a>';
            list.appendChild(li);
            return;
        }
        li.innerHTML = '<button type="button" class="cat-btn" aria-expanded="false" aria-haspopup="true" aria-controls="mega-' + it.id + '">' + esc(it.label) + ' <i class="fas fa-chevron-down"></i></button>';
        list.appendChild(li);

        var panel = document.createElement('div');
        panel.className = 'mega-panel'; panel.id = 'mega-' + it.id; panel.dataset.id = it.id;
        panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', it.label);
        var html = '<div class="mega-inner">';
        var idx = 0;
        it.groups.forEach(function (g) {
            html += '<div class="mega-col">' + (g.t ? '<h4>' + esc(g.t) + '</h4>' : '');
            html += '<ul class="mega-links' + (g.l.length > 11 ? ' two' : '') + '">';
            g.l.forEach(function (l) { html += '<li><a href="' + esc(l.h) + '" style="--i:' + (idx++) + '">' + esc(l.n) + '</a></li>'; });
            html += '</ul></div>';
        });
        if (it.feature) {
            html += '<a class="mega-feature" href="' + esc(it.feature.h) + '"><img src="' + esc(it.feature.img) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="removeBrokenImage(this)"><span>' + esc(it.feature.t) + ' <i class="fas fa-arrow-right"></i></span></a>';
        }
        html += '</div>';
        panel.innerHTML = html;
        layer.appendChild(panel);
    });

    bar.appendChild(list);
    navbar.insertAdjacentElement('afterend', bar);
    bar.insertAdjacentElement('afterend', layer);
    document.body.classList.add('has-catbar');

    /* ---- positioning: the main navbar shrinks on scroll, so keep the bar glued under it ---- */
    function layout() {
        var root = document.documentElement.style;
        root.setProperty('--nav-h', navbar.getBoundingClientRect().height + 'px');
        root.setProperty('--bar-h', bar.offsetHeight + 'px');
    }
    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('scroll', function () { requestAnimationFrame(layout); }, { passive: true });
    navbar.addEventListener('transitionend', layout);
    setTimeout(layout, 400);

    /* ---- open / close ---- */
    function setOpen(id, on) {
        var panel = document.getElementById('mega-' + id);
        var li = list.querySelector('[data-id="' + id + '"]');
        if (!panel || !li) return;
        panel.classList.toggle('open', on);
        li.classList.toggle('is-open', on);
        var b = li.querySelector('.cat-btn'); if (b) b.setAttribute('aria-expanded', String(on));
    }
    function openPanel(id) {
        clearTimeout(closeTimer);
        if (openId === id) return;
        if (openId) setOpen(openId, false);
        setOpen(id, true); openId = id;
    }
    function closeAll() {
        clearTimeout(closeTimer);
        if (openId) setOpen(openId, false);
        openId = null;
    }
    function scheduleClose() { clearTimeout(closeTimer); closeTimer = setTimeout(closeAll, 160); }

    list.querySelectorAll('.cat-item').forEach(function (li) {
        var id = li.dataset.id;
        if (!document.getElementById('mega-' + id)) return;
        var btn = li.querySelector('.cat-btn');
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (openId === id) closeAll(); else openPanel(id);
        });
        if (canHover) {
            li.addEventListener('mouseenter', function () { openPanel(id); });
            li.addEventListener('mouseleave', scheduleClose);
        }
    });
    layer.querySelectorAll('.mega-panel').forEach(function (p) {
        p.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
        p.addEventListener('mouseleave', scheduleClose);
        p.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    window.addEventListener('scroll', function () { if (openId && !canHover) closeAll(); }, { passive: true });

    /* ---- on the menu page, filter in place (no reload) ---- */
    var onMenuPage = /menu\.html$/i.test(location.pathname);
    layer.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]');
        if (!a || !onMenuPage || !/^menu\.html/.test(a.getAttribute('href'))) return;
        e.preventDefault();
        history.pushState(null, '', a.getAttribute('href'));
        closeAll();
        if (window.menuApplyURL) window.menuApplyURL(true);
        highlight();
    });
    window.addEventListener('popstate', function () { if (onMenuPage && window.menuApplyURL) { window.menuApplyURL(true); highlight(); } });

    /* ---- highlight the active top-level item ---- */
    function highlight() {
        var search = location.search || '';
        var found = null;
        if (search) {
            DATA.items.forEach(function (it) {
                it.groups.forEach(function (g) {
                    g.l.forEach(function (l) { if (!found && l.h === 'menu.html' + search) found = it.id; });
                });
                if (!found && it.href === 'menu.html' + search) found = it.id;
            });
            if (!found) {
                var p = new URLSearchParams(search), cat = p.get('cat');
                found = ({ cakes: 'cakes', bento: 'bento', theme: 'theme', desserts: 'desserts', hampers: 'desserts' })[cat] || null;
            }
        }
        list.querySelectorAll('.cat-item').forEach(function (li) { li.classList.toggle('is-active', li.dataset.id === found); });
    }
    highlight();
    window.catBarHighlight = highlight;
})();
