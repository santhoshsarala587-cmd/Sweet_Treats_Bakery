/* ============================================
   CART.JS — Single source of truth for the cart.
   This is the ONLY file that declares `cart` or
   touches cart state. No other JS file should
   redeclare `cart`, `renderCart`, `toggleCart`,
   `addToCart`, `removeFromCart`, `changeQuantity`,
   or `checkout` — that caused a SyntaxError before
   (duplicate `let cart` on every page).
   ============================================ */

let cart = [];

const MAX_QTY = 99;

/* ---- Bakery details used by UPI QR + the bill. CHANGE THESE to your real ones. ---- */
const BAKERY_NAME = 'Sweet Treats Bakery';
const BAKERY_PHONE = '+91 91501 75978';
const UPI_ID = 'sweettreats@upi';   // <- put your real UPI ID (VPA) here, e.g. yourname@okhdfcbank

/* Local-time YYYY-MM-DD. (toISOString() is UTC, which gives the wrong
   "today" for part of every day in India and other non-UTC zones.) */
function localISODate(d) {
    d = d || new Date();
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem('cart') || '[]');
        // Drop anything malformed so a corrupted/edited cart can never show NaN totals.
        cart = Array.isArray(saved)
            ? saved.filter(i => i && typeof i.name === 'string' && Number.isFinite(Number(i.price)) &&
                                Number.isInteger(Number(i.quantity)) && Number(i.quantity) > 0)
                   .map(i => ({ name: i.name, price: Number(i.price), quantity: Math.min(Number(i.quantity), MAX_QTY) }))
            : [];
    } catch (e) {
        cart = [];
    }
    renderCart();
}

function saveCart() {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (e) { /* private mode / storage full: cart still works for this page */ }
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (!sidebar || !overlay) return;
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
}

function addToCart(name, price, event, qty) {
    if (event) event.stopPropagation();

    const amount = Math.max(1, parseInt(qty, 10) || 1);
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.quantity = Math.min(existing.quantity + amount, MAX_QTY);
    } else {
        cart.push({ name, price: Number(price), quantity: Math.min(amount, MAX_QTY) });
    }

    saveCart();
    renderCart();
    showToast(`🎂 ${name} added to cart!`, 'success');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function changeQuantity(index, delta) {
    if (!cart[index]) return;
    cart[index].quantity = Math.min(cart[index].quantity + delta, MAX_QTY);
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    renderCart();
}

function renderCart() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartFooter = document.getElementById('cartFooter');
    const cartTotal = document.getElementById('cartTotal');
    if (!cartCount || !cartItems) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty 🎂</p>';
        if (cartFooter) cartFooter.style.display = 'none';
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div style="flex:1">
                    <div class="cart-item-name">${escapeHTML(item.name)}</div>
                    <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
                    <div class="cart-item-qty">
                        <button onclick="changeQuantity(${index}, -1)" aria-label="Decrease quantity">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)" aria-label="Increase quantity">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart(${index})" class="cart-item-remove" aria-label="Remove item">🗑️</button>
            </div>
        `).join('');

        if (cartFooter) cartFooter.style.display = 'block';
        if (cartTotal) cartTotal.textContent = '₹' + totalPrice.toLocaleString('en-IN');
    }

    const modal = document.getElementById('checkoutModal');
    if (modal && modal.classList.contains('open')) renderCheckout();
}

/* ============================================
   CHECKOUT FLOW — modal, review, place order.
   ============================================ */

const DELIVERY_FEE = 49;
const FREE_DELIVERY_OVER = 999;

function cartSubtotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function cartDeliveryFee() {
    const sub = cartSubtotal();
    return (sub === 0 || sub >= FREE_DELIVERY_OVER) ? 0 : DELIVERY_FEE;
}

/* ---- Promo code (advertised on the Order page) ---- */
const PROMO_CODE = 'SWEET10';
const PROMO_PERCENT = 10;
let appliedPromo = null;

function cartDiscount() {
    return appliedPromo ? Math.round(cartSubtotal() * PROMO_PERCENT / 100) : 0;
}

function promoAlreadyUsed() {
    try { return localStorage.getItem('promoUsed') === '1'; } catch (e) { return false; }
}

function applyPromo() {
    const input = document.getElementById('coPromo');
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (!code) { showToast('⚠️ Enter a promo code first.', 'error'); return; }
    if (code !== PROMO_CODE) { showToast('⚠️ That promo code isn’t valid.', 'error'); return; }
    if (promoAlreadyUsed()) { showToast(`⚠️ ${PROMO_CODE} is only valid on your first order.`, 'error'); return; }
    appliedPromo = PROMO_CODE;
    renderCheckout();
    showToast(`🎉 ${PROMO_CODE} applied: ${PROMO_PERCENT}% off!`, 'success');
}

function removePromo() {
    appliedPromo = null;
    const input = document.getElementById('coPromo');
    if (input) input.value = '';
    renderCheckout();
}

function inr(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
}

function ensureCheckoutModal() {
    if (document.getElementById('checkoutModal')) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
    <div class="checkout-modal" id="checkoutModal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
        <div class="checkout-backdrop" onclick="closeCheckout()"></div>
        <div class="checkout-panel">
            <button class="checkout-close" onclick="closeCheckout()" aria-label="Close checkout">✕</button>

            <div id="checkoutBody">
                <div class="checkout-head">
                    <span class="section-tag">Step 1 of 3</span>
                    <h3 id="checkoutTitle">Review Your <em>Order</em></h3>
                    <p>Adjust quantities, then add your delivery details.</p>
                </div>

                <div class="checkout-grid">
                    <div class="checkout-review">
                        <div class="checkout-items" id="checkoutItems"></div>
                        <div class="checkout-promo">
                            <input type="text" id="coPromo" placeholder="Promo code (e.g. SWEET10)" autocomplete="off" aria-label="Promo code">
                            <button type="button" id="coPromoBtn" onclick="applyPromo()">Apply</button>
                        </div>
                        <div class="checkout-totals" id="checkoutTotals"></div>
                    </div>

                    <form class="checkout-form" id="checkoutForm" onsubmit="proceedToPayment(event)" novalidate>
                        <div class="form-group">
                            <label for="coName">Full Name *</label>
                            <input type="text" id="coName" placeholder="Your full name" required>
                        </div>
                        <div class="checkout-row">
                            <div class="form-group">
                                <label for="coPhone">Phone *</label>
                                <input type="tel" id="coPhone" placeholder="+91 98765 43210" required>
                            </div>
                            <div class="form-group">
                                <label for="coEmail">Email *</label>
                                <input type="email" id="coEmail" placeholder="your@email.com" required>
                            </div>
                        </div>
                        <div class="checkout-row">
                            <div class="form-group">
                                <label for="coDate">Delivery Date *</label>
                                <input type="date" id="coDate" required>
                            </div>
                            <div class="form-group">
                                <label for="coType">Delivery Type *</label>
                                <select id="coType" required onchange="toggleCheckoutAddress()">
                                    <option value="">-- Select --</option>
                                    <option value="home">Home Delivery</option>
                                    <option value="pickup">Store Pickup</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group" id="coAddressGroup" style="display:none">
                            <label for="coAddress">Delivery Address *</label>
                            <textarea id="coAddress" rows="2" placeholder="House no, street, city, pincode"></textarea>
                        </div>
                        <div class="form-group">
                            <label for="coNotes">Notes (optional)</label>
                            <input type="text" id="coNotes" placeholder="Message on cake, allergies…">
                        </div>
                        <button type="submit" class="btn-primary btn-full" id="coSubmit">Continue to Payment</button>
                        <p class="checkout-fineprint">🔒 Secure card payment on the next step.</p>
                    </form>
                </div>
            </div>

            <div id="checkoutPayment" class="checkout-payment" hidden></div>

            <div id="checkoutSuccess" class="checkout-success" hidden></div>
        </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
}

function renderCheckout() {
    const items = document.getElementById('checkoutItems');
    const totals = document.getElementById('checkoutTotals');
    if (!items || !totals) return;

    if (cart.length === 0) {
        items.innerHTML = '<p class="empty-cart">Your cart is empty 🎂</p>';
        totals.innerHTML = '';
        const submit = document.getElementById('coSubmit');
        if (submit) submit.disabled = true;
        return;
    }

    const submit = document.getElementById('coSubmit');
    if (submit) submit.disabled = false;

    items.innerHTML = cart.map((item, i) => `
        <div class="checkout-item">
            <div class="checkout-item-info">
                <span class="checkout-item-name">${escapeHTML(item.name)}</span>
                <span class="checkout-item-unit">${inr(item.price)} each</span>
            </div>
            <div class="checkout-qty">
                <button type="button" onclick="changeQuantity(${i}, -1)" aria-label="Decrease quantity">−</button>
                <span>${item.quantity}</span>
                <button type="button" onclick="changeQuantity(${i}, 1)" aria-label="Increase quantity">+</button>
            </div>
            <div class="checkout-item-total">${inr(item.price * item.quantity)}</div>
            <button type="button" class="checkout-item-remove" onclick="removeFromCart(${i})" aria-label="Remove ${escapeHTML(item.name)}">🗑️</button>
        </div>`).join('');

    const sub = cartSubtotal();
    const fee = cartDeliveryFee();
    const disc = cartDiscount();

    const promoInput = document.getElementById('coPromo');
    const promoBtn = document.getElementById('coPromoBtn');
    if (promoInput && promoBtn) {
        promoInput.disabled = !!appliedPromo;
        if (appliedPromo) promoInput.value = appliedPromo;
        promoBtn.textContent = appliedPromo ? 'Remove' : 'Apply';
        promoBtn.setAttribute('onclick', appliedPromo ? 'removePromo()' : 'applyPromo()');
    }

    totals.innerHTML = `
        <div class="checkout-line"><span>Subtotal</span><span>${inr(sub)}</span></div>
        ${disc > 0 ? `<div class="checkout-line checkout-discount"><span>Promo ${appliedPromo} (−${PROMO_PERCENT}%)</span><span>−${inr(disc)}</span></div>` : ''}
        <div class="checkout-line"><span>Delivery</span><span>${fee === 0 ? 'Free' : inr(fee)}</span></div>
        ${fee > 0 ? `<p class="checkout-hint">Add ${inr(FREE_DELIVERY_OVER - sub)} more for free delivery.</p>` : ''}
        <div class="checkout-line checkout-grand"><span>Total</span><span>${inr(sub - disc + fee)}</span></div>`;
}

function checkout(prefill) {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }

    ensureCheckoutModal();
    document.getElementById('checkoutBody').hidden = false;
    document.getElementById('checkoutSuccess').hidden = true;
    document.getElementById('checkoutPayment').hidden = true;
    renderCheckout();

    const dateEl = document.getElementById('coDate');
    if (dateEl) {
        const t = new Date();
        t.setDate(t.getDate() + 1);
        dateEl.min = localISODate();
        if (!dateEl.value || dateEl.value < dateEl.min) dateEl.value = localISODate(t);
    }

    // Optional: pre-fill from the Order Now form (plain object, not an Event)
    if (prefill && typeof prefill === 'object' && !(prefill instanceof Event)) {
        const map = { coName: 'name', coPhone: 'phone', coEmail: 'email', coDate: 'date', coType: 'type', coAddress: 'address', coNotes: 'notes' };
        Object.keys(map).forEach(id => {
            const el = document.getElementById(id);
            if (el && prefill[map[id]]) el.value = prefill[map[id]];
        });
        toggleCheckoutAddress();
    }

    const sidebar = document.getElementById('cartSidebar');
    if (sidebar && sidebar.classList.contains('open')) toggleCart();

    document.getElementById('checkoutModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCheckout() {
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
}

function toggleCheckoutAddress() {
    const type = document.getElementById('coType').value;
    const group = document.getElementById('coAddressGroup');
    group.style.display = type === 'home' ? 'block' : 'none';
}

let pendingOrder = null;

function proceedToPayment(event) {
    if (event) event.preventDefault();

    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }

    const name = document.getElementById('coName').value.trim();
    const phone = document.getElementById('coPhone').value.trim();
    const email = document.getElementById('coEmail').value.trim();
    const date = document.getElementById('coDate').value;
    const type = document.getElementById('coType').value;
    const address = document.getElementById('coAddress').value.trim();

    if (!name || !phone || !email || !date || !type) {
        showToast('⚠️ Please fill all required fields!', 'error');
        return;
    }
    if (!isValidEmail(email)) {
        showToast('⚠️ Please enter a valid email address!', 'error');
        return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
        showToast('⚠️ Please enter a valid phone number!', 'error');
        return;
    }
    if (type === 'home' && !address) {
        showToast('⚠️ Please enter your delivery address!', 'error');
        return;
    }
    if (date < localISODate()) {
        showToast('⚠️ Please pick today or a future delivery date!', 'error');
        return;
    }

    const sub = cartSubtotal();
    const fee = cartDeliveryFee();
    const discount = cartDiscount();
    const total = sub - discount + fee;

    pendingOrder = {
        name, phone, email, date, type, address,
        notes: (document.getElementById('coNotes') || {}).value || '',
        items: cart.map(i => ({ ...i })),
        sub, fee, discount, promo: discount > 0 ? appliedPromo : null, total
    };

    renderPayment();
    document.getElementById('checkoutBody').hidden = true;
    document.getElementById('checkoutPayment').hidden = false;
}

/* Backwards compatible alias */
function placeOrder(event) { return proceedToPayment(event); }

/* ============================================
   PAYMENT STEP — card checkout (demo mode).
   Cards are validated in the browser only; this
   offline build has no server, so no real charge
   is made. Use 4242 4242 4242 4242 to test.
   ============================================ */

/* ================= PAYMENT (Card / UPI + QR / Net Banking) + BILL DOWNLOAD ================= */

let payMethod = 'card';
let lastPaidOrder = null;

const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank',
               'Indian Bank', 'Canara Bank', 'Bank of Baroda', 'Punjab National Bank', 'Union Bank of India'];

const QR_LIB_URL = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
const PDF_LIB_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => reject(new Error('Could not load ' + src));
        document.head.appendChild(s);
    });
}

function upiLink(o) {
    const q = new URLSearchParams({
        pa: UPI_ID, pn: BAKERY_NAME, am: Number(o.total).toFixed(2), cu: 'INR', tn: 'Order ' + o.orderId, tr: o.orderId
    });
    return 'upi://pay?' + q.toString().replace(/\+/g, '%20');
}

function payButtonLabel() {
    const o = pendingOrder;
    if (!o) return 'Pay';
    if (payMethod === 'upi') return `✅ I’ve paid ${inr(o.total)}`;
    if (payMethod === 'netbanking') return '🏦 Continue to bank';
    return `🔒 Pay ${inr(o.total)}`;
}

function renderPayment() {
    const el = document.getElementById('checkoutPayment');
    if (!el || !pendingOrder) return;
    const o = pendingOrder;
    if (!o.orderId) o.orderId = 'STB-' + Date.now().toString().slice(-6);
    payMethod = 'card';

    el.innerHTML = `
        <div class="checkout-head">
            <span class="section-tag">Step 2 of 3</span>
            <h3>Secure <em>Payment</em></h3>
            <p>Choose how you’d like to pay.</p>
        </div>

        <div class="pay-wrap">
            <div class="pay-summary">
                <div class="pay-amount">
                    <span>Amount due</span>
                    <strong>${inr(o.total)}</strong>
                </div>
                <div class="checkout-line"><span>Subtotal</span><span>${inr(o.sub)}</span></div>
                ${o.discount > 0 ? `<div class="checkout-line checkout-discount"><span>Promo ${escapeHTML(o.promo)}</span><span>−${inr(o.discount)}</span></div>` : ''}
                <div class="checkout-line"><span>Delivery</span><span>${o.fee === 0 ? 'Free' : inr(o.fee)}</span></div>
                <p class="pay-to">Paying <strong>${BAKERY_NAME}</strong><br>Order ${o.orderId}<br>Receipt to ${escapeHTML(o.email)}</p>
            </div>

            <form class="checkout-form pay-form" id="payForm" onsubmit="payNow(event)" novalidate>
                <div class="pay-methods" role="group" aria-label="Payment method">
                    <button type="button" class="pay-method active" data-method="card" aria-pressed="true" onclick="selectPayMethod('card')">💳 Card</button>
                    <button type="button" class="pay-method" data-method="upi" aria-pressed="false" onclick="selectPayMethod('upi')">📱 UPI / QR</button>
                    <button type="button" class="pay-method" data-method="netbanking" aria-pressed="false" onclick="selectPayMethod('netbanking')">🏦 Net Banking</button>
                </div>
                <div id="payBody"></div>
                <button type="submit" class="btn-primary btn-full" id="payBtn"></button>
                <button type="button" class="pay-back" onclick="backToDetails()">← Back to order details</button>
            </form>
        </div>`;
    renderPayBody();
}

function selectPayMethod(method) {
    payMethod = method;
    document.querySelectorAll('.pay-method').forEach(b => {
        const on = b.dataset.method === method;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
    });
    renderPayBody();
}

function renderPayBody() {
    const body = document.getElementById('payBody');
    const o = pendingOrder;
    if (!body || !o) return;

    if (payMethod === 'card') {
        body.innerHTML = `
            <div class="form-group">
                <label for="payName">Name on card *</label>
                <input type="text" id="payName" value="${escapeHTML(o.name)}" required>
            </div>
            <div class="form-group">
                <label for="payCard">Card number *</label>
                <input type="text" id="payCard" inputmode="numeric" autocomplete="cc-number"
                       placeholder="4242 4242 4242 4242" maxlength="23" required oninput="formatCardNumber(this)">
                <span class="pay-brand" id="payBrand">Visa · Mastercard · Amex · RuPay</span>
            </div>
            <div class="checkout-row">
                <div class="form-group">
                    <label for="payExp">Expiry (MM/YY) *</label>
                    <input type="text" id="payExp" inputmode="numeric" placeholder="12/29" maxlength="5" required oninput="formatExpiry(this)">
                </div>
                <div class="form-group">
                    <label for="payCvc">CVC *</label>
                    <input type="password" id="payCvc" inputmode="numeric" placeholder="•••" maxlength="4" required oninput="this.value=this.value.replace(/\\D/g,'')">
                </div>
            </div>
            <p class="checkout-fineprint">Demo mode — no real card is charged. Test with 4242 4242 4242 4242.</p>`;
    } else if (payMethod === 'upi') {
        body.innerHTML = `
            <div class="upi-box">
                <div class="upi-qr" id="upiQr" aria-label="UPI QR code"></div>
                <div class="upi-info">
                    <strong>Scan &amp; pay ${inr(o.total)}</strong>
                    <p>Open GPay, PhonePe, Paytm or any UPI app and scan this QR.</p>
                    <p class="upi-id">UPI ID: <code>${escapeHTML(UPI_ID)}</code></p>
                    <a class="upi-open" href="${escapeHTML(upiLink(o))}">📲 Open UPI app (on phone)</a>
                </div>
            </div>
            <p class="checkout-fineprint">After you pay in your UPI app, tap “I’ve paid”. (Demo mode: payment is not verified automatically.)</p>`;
        drawUpiQr();
    } else {
        body.innerHTML = `
            <div class="form-group">
                <label>Select your bank *</label>
                <div class="bank-grid" role="radiogroup" aria-label="Bank">
                    ${BANKS.map((b, i) => `<label class="bank-opt"><input type="radio" name="payBank" value="${escapeHTML(b)}" ${i === 0 ? 'checked' : ''}><span>🏦 ${escapeHTML(b)}</span></label>`).join('')}
                </div>
            </div>
            <p class="checkout-fineprint">Demo mode — you won’t be sent to a real bank. Never type real bank passwords into a demo site.</p>`;
    }
    const btn = document.getElementById('payBtn');
    if (btn) { btn.disabled = false; btn.innerHTML = payButtonLabel(); }
}

function drawUpiQr() {
    const box = document.getElementById('upiQr');
    if (!box || !pendingOrder) return;
    const link = upiLink(pendingOrder);
    box.innerHTML = '<span class="upi-loading">Generating QR…</span>';
    const render = () => {
        const target = document.getElementById('upiQr');
        if (!target) return;
        target.innerHTML = '';
        new QRCode(target, { text: link, width: 200, height: 200, colorDark: '#2b1810', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    };
    if (window.QRCode) { render(); return; }
    loadScriptOnce(QR_LIB_URL).then(render).catch(() => {
        const target = document.getElementById('upiQr');
        if (target) target.innerHTML = '<span class="upi-loading">QR could not load. Check your internet, or pay to the UPI ID shown.</span>';
    });
}

function startProcessing(label, info) {
    const btn = document.getElementById('payBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="pay-spinner"></span> ' + label; }
    document.querySelectorAll('.pay-method').forEach(b => { b.disabled = true; });
    setTimeout(() => finishPayment(info), 1800);
}

function payNow(event) {
    if (event) event.preventDefault();
    if (!pendingOrder) return;

    if (payMethod === 'upi') {
        const ref = String(Math.floor(1e11 + Math.random() * 9e11));
        startProcessing('Confirming UPI payment…', { method: 'UPI', detail: 'UPI Ref ' + ref });
        return;
    }

    if (payMethod === 'netbanking') {
        const chosen = document.querySelector('input[name="payBank"]:checked');
        if (!chosen) { showToast('⚠️ Please select your bank.', 'error'); return; }
        startProcessing('Connecting to ' + chosen.value + '…', { method: 'Net Banking', detail: chosen.value });
        return;
    }

    const holder = document.getElementById('payName').value.trim();
    const card = document.getElementById('payCard').value.replace(/\D/g, '');
    const exp = document.getElementById('payExp').value;
    const cvc = document.getElementById('payCvc').value;

    if (!holder) { showToast('⚠️ Enter the name on your card.', 'error'); return; }
    if (!luhnValid(card)) { showToast('⚠️ That card number looks invalid.', 'error'); return; }
    const m = exp.match(/^(\d{2})\/(\d{2})$/);
    if (!m || +m[1] < 1 || +m[1] > 12) { showToast('⚠️ Enter expiry as MM/YY.', 'error'); return; }
    const expDate = new Date(2000 + +m[2], +m[1], 0, 23, 59, 59);
    if (expDate < new Date()) { showToast('⚠️ That card has expired.', 'error'); return; }
    if (cvc.length < 3) { showToast('⚠️ Enter the 3-digit CVC.', 'error'); return; }

    startProcessing('Processing payment…', { method: 'Card', detail: 'Card •••• ' + card.slice(-4) });
}

function finishPayment(info) {
    const o = pendingOrder;
    if (!o) return;
    const paymentId = 'pay_' + Math.random().toString(36).slice(2, 12);
    const record = { ...o, paymentId, method: info.method, detail: info.detail, paid: true, paidAt: new Date().toISOString() };
    lastPaidOrder = record;
    const itemsHTML = o.items.map(i => `<li>${escapeHTML(i.name)} × ${i.quantity} <span>${inr(i.price * i.quantity)}</span></li>`).join('');

    try {
        localStorage.setItem('lastOrder', JSON.stringify(record));
        if (o.promo) localStorage.setItem('promoUsed', '1');
    } catch (e) { /* storage optional */ }

    document.getElementById('checkoutPayment').hidden = true;
    const success = document.getElementById('checkoutSuccess');
    success.hidden = false;
    success.innerHTML = `
        <div class="checkout-success-icon">🎉</div>
        <span class="section-tag">Step 3 of 3</span>
        <h3>Payment <em>Successful</em></h3>
        <p class="checkout-order-id">Order <strong>${o.orderId}</strong> · Payment <strong>${paymentId}</strong></p>
        <ul class="checkout-success-items">${itemsHTML}</ul>
        <div class="checkout-line checkout-grand"><span>Paid by ${escapeHTML(info.method)} · ${escapeHTML(info.detail)}</span><span>${inr(o.total)}</span></div>
        <p class="checkout-success-note">Thanks, ${escapeHTML(o.name)}! We'll call ${escapeHTML(o.phone)} to confirm your ${o.type === 'home' ? 'delivery' : 'pickup'} on ${escapeHTML(o.date)}.</p>
        <div class="success-actions">
            <button class="btn-primary" onclick="downloadBill()">⬇️ Download Bill (PDF)</button>
            <button class="btn-secondary-lite" onclick="closeCheckout()">Continue Browsing</button>
        </div>`;

    showToast(`✅ Paid ${inr(o.total)} — order ${o.orderId}`, 'success');

    cart = [];
    saveCart();
    renderCart();
    pendingOrder = null;
    appliedPromo = null;
    document.getElementById('checkoutForm').reset();
    const promoInput = document.getElementById('coPromo');
    if (promoInput) { promoInput.value = ''; promoInput.disabled = false; }
    document.getElementById('coAddressGroup').style.display = 'none';
}

/* ---------------- Bill download ---------------- */
function getBillRecord() {
    if (lastPaidOrder) return lastPaidOrder;
    try { return JSON.parse(localStorage.getItem('lastOrder') || 'null'); } catch (e) { return null; }
}

async function downloadBill() {
    const r = getBillRecord();
    if (!r) { showToast('⚠️ No paid order found to download.', 'error'); return; }
    try {
        if (!window.jspdf) await loadScriptOnce(PDF_LIB_URL);
        buildPdfBill(r);
        showToast('⬇️ Bill downloaded', 'success');
    } catch (e) {
        downloadHtmlBill(r);   // offline fallback
        showToast('⬇️ Bill downloaded (HTML copy — open it and press Print to save as PDF)', 'success');
    }
}

function buildPdfBill(r) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const rs = n => 'Rs. ' + Number(n).toLocaleString('en-IN');
    const when = new Date(r.paidAt || Date.now()).toLocaleString('en-IN');
    let y = 20;

    doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(200, 80, 58);
    doc.text(BAKERY_NAME, 14, y);
    doc.setFontSize(14); doc.setTextColor(40, 24, 16);
    doc.text('BILL / RECEIPT', 196, y, { align: 'right' });
    y += 7; doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(90, 70, 60);
    doc.text('Phone: ' + BAKERY_PHONE, 14, y);
    doc.text('Bill No: ' + r.orderId, 196, y, { align: 'right' });
    y += 5; doc.text('Fresh baked, made with love', 14, y);
    doc.text('Date: ' + when, 196, y, { align: 'right' });
    y += 4; doc.setDrawColor(200, 80, 58); doc.line(14, y, 196, y);

    y += 8; doc.setTextColor(40, 24, 16); doc.setFont('helvetica', 'bold'); doc.text('Billed to', 14, y);
    doc.text('Delivery', 110, y);
    doc.setFont('helvetica', 'normal'); y += 5;
    const left = [r.name, 'Phone: ' + r.phone, r.email];
    const dtype = r.type === 'home' ? 'Home delivery' : 'Store pickup';
    const right = [dtype + ' on ' + r.date].concat(r.type === 'home' && r.address ? doc.splitTextToSize(r.address, 85) : []);
    const rows = Math.max(left.length, right.length);
    for (let i = 0; i < rows; i++) {
        if (left[i]) doc.text(String(left[i]), 14, y);
        if (right[i]) doc.text(String(right[i]), 110, y);
        y += 5;
    }

    y += 3; doc.setFillColor(253, 242, 236); doc.rect(14, y - 5, 182, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('Item', 16, y); doc.text('Qty', 120, y, { align: 'right' });
    doc.text('Rate', 155, y, { align: 'right' }); doc.text('Amount', 194, y, { align: 'right' });
    doc.setFont('helvetica', 'normal'); y += 8;

    r.items.forEach(i => {
        const nameLines = doc.splitTextToSize(String(i.name), 90);
        if (y > 265) { doc.addPage(); y = 20; }
        doc.text(nameLines, 16, y);
        doc.text(String(i.quantity), 120, y, { align: 'right' });
        doc.text(rs(i.price), 155, y, { align: 'right' });
        doc.text(rs(i.price * i.quantity), 194, y, { align: 'right' });
        y += 5 * nameLines.length + 2;
        doc.setDrawColor(230, 215, 205); doc.line(14, y - 4, 196, y - 4);
    });

    y += 3;
    const line = (label, val, bold) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(bold ? 12 : 10);
        doc.text(label, 140, y); doc.text(val, 194, y, { align: 'right' }); y += bold ? 7 : 6;
    };
    if (y > 245) { doc.addPage(); y = 20; }
    line('Subtotal', rs(r.sub));
    if (r.discount > 0) line('Promo ' + r.promo, '- ' + rs(r.discount));
    line('Delivery', r.fee === 0 ? 'Free' : rs(r.fee));
    doc.setDrawColor(40, 24, 16); doc.line(138, y - 4, 196, y - 4);
    line('TOTAL PAID', rs(r.total), true);

    y += 4; doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text('Payment: ' + r.method + ' (' + String(r.detail).replace('•', '*') + ')', 14, y); y += 5;
    doc.text('Payment ID: ' + r.paymentId + '   |   Status: PAID', 14, y); y += 10;
    doc.setTextColor(200, 80, 58); doc.setFont('helvetica', 'bold');
    doc.text('Thank you for choosing ' + BAKERY_NAME + '!', 105, y, { align: 'center' });

    doc.save('Bill-' + r.orderId + '.pdf');
}

function downloadHtmlBill(r) {
    const when = new Date(r.paidAt || Date.now()).toLocaleString('en-IN');
    const rows = r.items.map(i => `<tr><td>${escapeHTML(i.name)}</td><td>${i.quantity}</td><td>${inr(i.price)}</td><td>${inr(i.price * i.quantity)}</td></tr>`).join('');
    const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bill ${r.orderId}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:30px auto;color:#2b1810}h1{color:#c8503a;margin:0}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{padding:8px;border-bottom:1px solid #e6d7cd;text-align:left}th{background:#fdf2ec}td:nth-child(n+2),th:nth-child(n+2){text-align:right}.t{text-align:right;line-height:1.8}.g{font-size:1.2em;font-weight:bold}</style></head><body>
<h1>${BAKERY_NAME}</h1><p>Phone: ${BAKERY_PHONE}<br>Bill No: <b>${r.orderId}</b> · ${when}</p>
<p><b>Billed to:</b> ${escapeHTML(r.name)} · ${escapeHTML(r.phone)} · ${escapeHTML(r.email)}<br><b>${r.type === 'home' ? 'Home delivery' : 'Store pickup'}</b> on ${escapeHTML(r.date)}${r.type === 'home' && r.address ? '<br>' + escapeHTML(r.address) : ''}</p>
<table><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>${rows}</table>
<div class="t">Subtotal: ${inr(r.sub)}<br>${r.discount > 0 ? 'Promo ' + escapeHTML(r.promo) + ': −' + inr(r.discount) + '<br>' : ''}Delivery: ${r.fee === 0 ? 'Free' : inr(r.fee)}<br><span class="g">Total paid: ${inr(r.total)}</span></div>
<p>Payment: ${escapeHTML(r.method)} (${escapeHTML(r.detail)}) · ID ${r.paymentId} · <b>PAID</b></p><p style="color:#c8503a"><b>Thank you for choosing ${BAKERY_NAME}!</b></p></body></html>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }));
    a.download = 'Bill-' + r.orderId + '.html';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}


function backToDetails() {
    document.getElementById('checkoutPayment').hidden = true;
    document.getElementById('checkoutBody').hidden = false;
}

function formatCardNumber(input) {
    const digits = input.value.replace(/\D/g, '').slice(0, 19);
    input.value = digits.replace(/(.{4})/g, '$1 ').trim();
    const brand = document.getElementById('payBrand');
    if (!brand) return;
    let label = 'Visa · Mastercard · Amex · RuPay';
    if (/^4/.test(digits)) label = '💳 Visa';
    else if (/^5[1-5]|^2[2-7]/.test(digits)) label = '💳 Mastercard';
    else if (/^3[47]/.test(digits)) label = '💳 American Express';
    else if (/^6/.test(digits)) label = '💳 RuPay / Discover';
    brand.textContent = label;
}

function formatExpiry(input) {
    const d = input.value.replace(/\D/g, '').slice(0, 4);
    input.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
}

function luhnValid(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
        let n = parseInt(num[i], 10);
        if (alt) { n *= 2; if (n > 9) n -= 9; }
        sum += n; alt = !alt;
    }
    return num.length >= 13 && sum % 10 === 0;
}



document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeCheckout();
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar && sidebar.classList.contains('open')) toggleCart();
});

/* Escapes text for BOTH element content and attribute values.
   (The old version used innerHTML only, which leaves " and ' alone, so a
   name like  Ann" onfocus="…  could break out of an attribute.) */
function escapeHTML(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/* Keep the cart badge in sync when it changes in another tab. */
window.addEventListener('storage', function (e) {
    if (e.key === 'cart') loadCart();
});

document.addEventListener('DOMContentLoaded', loadCart);
