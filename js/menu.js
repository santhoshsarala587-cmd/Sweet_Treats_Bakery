/* MENU.JS — categories, sub-categories, occasions, search, sort and "load more".
   Cards carry data-cat (main category) and data-tags (sub-category / occasion / relationship tags).
   URLs:  menu.html?cat=theme&sub=spiderman   menu.html?occ=birthday-cakes   menu.html?rel=husband */

var STEP = 24;
var S = { cat: 'all', sub: '', occ: '', rel: '', limit: STEP };
var MENU_CARDS = [];
var NAVD = window.NAV_DATA || { subs: {}, context: {}, cats: {}, items: [] };
var HREF_LABEL = {};
(NAVD.items || []).forEach(function (it) { (it.groups || []).forEach(function (g) { g.l.forEach(function (l) { HREF_LABEL[l.h] = l.n; }); }); });

function menuEl(id) { return document.getElementById(id); }
function escHTML(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function readURL() {
    var p = new URLSearchParams(location.search);
    S.cat = p.get('cat') || 'all';
    S.sub = p.get('sub') || '';
    S.occ = p.get('occ') || '';
    S.rel = p.get('rel') || '';
    S.limit = STEP;
    var legacy = decodeURIComponent((location.hash || '').replace('#', ''));   // old links like menu.html#cakes
    if (!location.search && legacy && NAVD.cats && NAVD.cats[legacy]) S.cat = legacy;
}

function writeURL() {
    var p = new URLSearchParams();
    if (S.cat !== 'all') p.set('cat', S.cat);
    if (S.sub) p.set('sub', S.sub);
    if (S.occ) p.set('occ', S.occ);
    if (S.rel) p.set('rel', S.rel);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    if (window.catBarHighlight) window.catBarHighlight();
}

function filterMenu(cat) {
    S.cat = cat || 'all'; S.sub = ''; S.occ = ''; S.rel = ''; S.limit = STEP;
    writeURL(); render(true);
}

function setSub(sub) {
    S.sub = sub || ''; S.limit = STEP;
    writeURL(); render(true);
}

function clearContext() { filterMenu('all'); }

function matches(card, term) {
    if (S.cat !== 'all' && card.dataset.cat !== S.cat) return false;
    if (S.sub && !card._tags.has(S.sub)) return false;
    if (S.occ && !card._tags.has('occ-' + S.occ)) return false;
    if (S.rel && !card._tags.has('rel-' + S.rel)) return false;
    if (term) {
        // name + category + description only (not the button text)
        var d = card.querySelector('.menu-card-body p');
        var hay = (card.dataset.name + ' ' + card.dataset.cat + ' ' + (d ? d.textContent : '')).toLowerCase();
        if (hay.indexOf(term) === -1) return false;
    }
    return true;
}

function currentLabel() {
    var p = new URLSearchParams();
    if (S.cat !== 'all') p.set('cat', S.cat);
    if (S.sub) p.set('sub', S.sub);
    if (S.occ) p.set('occ', S.occ);
    if (S.rel) p.set('rel', S.rel);
    var qs = p.toString();
    var fromNav = HREF_LABEL['menu.html' + (qs ? '?' + qs : '')];
    if (fromNav) return fromNav;
    if (S.occ) return (NAVD.context['occ:' + S.occ] || S.occ);
    if (S.rel) return (NAVD.context['rel:' + S.rel] || S.rel);
    if (S.sub) { var list = (NAVD.subs[S.cat] || []).filter(function (x) { return x[0] === S.sub; }); return list.length ? list[0][1] : S.sub; }
    return '';
}

function render(animate) {
    var grid = menuEl('menuGrid');
    if (!grid) return;
    var searchEl = menuEl('menuSearch');
    var term = (searchEl ? searchEl.value : '').trim().toLowerCase();
    var sort = (menuEl('menuSort') || {}).value || 'featured';
    var clearBtn = menuEl('searchClear');
    if (clearBtn) clearBtn.classList.toggle('show', term.length > 0);

    MENU_CARDS = Array.prototype.slice.call(grid.querySelectorAll('.menu-card'));
    MENU_CARDS.forEach(function (c, i) {
        if (c.dataset.index === undefined) c.dataset.index = i;
        if (!c._tags) c._tags = new Set((c.dataset.tags || '').split(' '));
    });

    // sort from the ORIGINAL order so "Featured" really restores it
    var sorted = MENU_CARDS.slice().sort(function (a, b) {
        if (sort === 'price-asc') return a.dataset.price - b.dataset.price || a.dataset.index - b.dataset.index;
        if (sort === 'price-desc') return b.dataset.price - a.dataset.price || a.dataset.index - b.dataset.index;
        if (sort === 'name') return a.dataset.name.localeCompare(b.dataset.name);
        return a.dataset.index - b.dataset.index;
    });
    sorted.forEach(function (c) { grid.appendChild(c); });

    var matched = sorted.filter(function (c) { return matches(c, term); });
    var shown = 0;
    sorted.forEach(function (c) {
        var isMatch = matched.indexOf(c) !== -1;
        var show = isMatch && shown < S.limit;
        if (show) shown++;
        c.classList.toggle('hidden', !show);
        if (show) {
            c.classList.add('visible');
            if (animate && shown <= 14) {
                c.style.setProperty('--i', shown - 1);
                c.classList.remove('pop-in'); void c.offsetWidth; c.classList.add('pop-in');
            }
        }
    });

    // category pills (active state + live counts)
    var counts = { all: MENU_CARDS.length };
    MENU_CARDS.forEach(function (c) { counts[c.dataset.cat] = (counts[c.dataset.cat] || 0) + 1; });
    document.querySelectorAll('.filter-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.filter === S.cat && !S.occ && !S.rel);
    });
    var tag = document.querySelector('.menu-section .section-tag');
    if (tag) tag.textContent = 'Handcrafted Treats';

    // sub-category chips (only the ones that have products)
    var chips = menuEl('menuSubChips');
    if (chips) {
        var subs = (S.cat !== 'all' && !S.occ && !S.rel) ? (NAVD.subs[S.cat] || []) : [];
        var html = '';
        if (subs.length) {
            html += '<button class="menu-subchip' + (S.sub ? '' : ' active') + '" onclick="setSub(\'\')">All ' + escHTML((NAVD.cats[S.cat] || '')) + '</button>';
            subs.forEach(function (x) {
                var n = MENU_CARDS.filter(function (c) { return c.dataset.cat === S.cat && c._tags.has(x[0]); }).length;
                if (n > 0 || S.sub === x[0]) html += '<button class="menu-subchip' + (S.sub === x[0] ? ' active' : '') + '" onclick="setSub(\'' + x[0] + '\')">' + escHTML(x[1]) + '</button>';
            });
        }
        chips.innerHTML = html;
        chips.classList.toggle('has-chips', !!html);
    }

    // breadcrumb / context bar
    var ctx = menuEl('menuContext');
    if (ctx) {
        var lab = currentLabel();
        if (lab && (S.occ || S.rel || S.sub)) {
            ctx.hidden = false;
            var root = S.occ ? 'Occasions' : (S.rel ? 'By Relationship' : (NAVD.cats[S.cat] || 'Menu'));
            ctx.innerHTML = '<span><i class="fas fa-location-dot"></i> ' + escHTML(root) + ' <i class="fas fa-chevron-right"></i> <strong>' + escHTML(lab) + '</strong></span><button type="button" onclick="clearContext()"><i class="fas fa-xmark"></i> Clear</button>';
        } else { ctx.hidden = true; ctx.innerHTML = ''; }
    }

    var empty = menuEl('menuEmpty');
    if (empty) {
        empty.hidden = matched.length !== 0;
        if (matched.length === 0) {
            var l2 = currentLabel();
            empty.innerHTML = '<i class="fas fa-cake-candles"></i><h3>' + (l2 ? 'No ready-made ' + escHTML(l2) + ' yet' : 'No treats found') + '</h3><p>' +
                (l2 ? 'But we can bake one just for you! Tell us your idea and we will design it.' : 'Try a different search or reset the filters.') +
                '</p><div class="empty-actions"><a class="btn-primary" href="custom-cake.html"><i class="fas fa-palette"></i> Request a custom cake</a> <button class="btn-outline" onclick="resetMenu()">Reset filters</button></div>';
        }
        grid.appendChild(empty);
    }

    var count = menuEl('menuResultCount');
    if (count) { count.textContent = ''; count.hidden = true; }

    var more = menuEl('loadMoreBtn');
    if (more) {
        var left = matched.length - shown;
        more.hidden = left <= 0;
        more.innerHTML = 'Load more treats <i class="fas fa-arrow-down"></i>';
    }
}

function applyMenu() { S.limit = STEP; render(true); }
function loadMoreMenu() { S.limit += STEP; render(false); var cards = document.querySelectorAll('.menu-card:not(.hidden)'); var first = cards[S.limit - STEP]; if (first) first.classList.add('pop-in'); }
function clearMenuSearch() { var e = menuEl('menuSearch'); if (e) { e.value = ''; e.focus(); } applyMenu(); }
function resetMenu() {
    var e = menuEl('menuSearch'); if (e) e.value = '';
    var s = menuEl('menuSort'); if (s) s.value = 'featured';
    filterMenu('all');
}
function refreshMenuCounts() { render(false); }              // called when a broken photo removes its card
window.menuApplyURL = function (animate) { readURL(); render(!!animate); var g = menuEl('menuGrid'); if (g && animate) { var top = g.getBoundingClientRect().top + window.scrollY - 190; window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); } };

document.addEventListener('DOMContentLoaded', function () {
    if (!menuEl('menuGrid')) return;
    readURL();
    render(true);
});
