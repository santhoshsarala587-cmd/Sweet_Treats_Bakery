/* ORDER.JS — order form logic and live price preview.
   Cart + checkout + nav + toast logic lives in cart.js / main.js.
   "Continue to Payment" puts the chosen item in the cart and opens the
   same secure checkout used everywhere else on the site. */

function updateOrderPreview() {
    const itemSelect = document.getElementById('item');
    const qtyInput = document.getElementById('quantity');
    const summary = document.getElementById('orderSummary');
    if (!itemSelect || !qtyInput || !summary) return;

    const quantity = Math.min(Math.max(parseInt(qtyInput.value, 10) || 1, 1), 50);
    const selected = itemSelect.options[itemSelect.selectedIndex];

    if (!selected || !selected.dataset.price) {
        summary.style.display = 'none';
        return;
    }

    const total = parseInt(selected.dataset.price, 10) * quantity;
    document.getElementById('summaryItemTotal').textContent = '₹' + total.toLocaleString('en-IN');
    document.getElementById('summaryGrandTotal').textContent = '₹' + total.toLocaleString('en-IN');
    summary.style.display = 'block';
}

function toggleAddress() {
    const deliveryType = document.getElementById('deliveryType').value;
    const addressGroup = document.getElementById('addressGroup');
    const address = document.getElementById('address');

    if (deliveryType === 'home') {
        addressGroup.style.display = 'block';
        address.required = true;
    } else {
        addressGroup.style.display = 'none';
        address.required = false;
    }
}

function submitOrder(event) {
    event.preventDefault();

    const name = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const itemSelect = document.getElementById('item');
    const item = itemSelect.value;
    const quantity = parseInt(document.getElementById('quantity').value, 10);
    const deliveryDate = document.getElementById('deliveryDate').value;
    const deliveryType = document.getElementById('deliveryType').value;
    const address = document.getElementById('address').value.trim();
    const notes = document.getElementById('notes').value.trim();

    if (!name || !phone || !email || !item || !quantity || !deliveryDate || !deliveryType) {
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
    if (quantity < 1 || quantity > 50) {
        showToast('⚠️ Quantity must be between 1 and 50.', 'error');
        return;
    }
    if (deliveryType === 'home' && !address) {
        showToast('⚠️ Please enter delivery address!', 'error');
        return;
    }
    if (deliveryDate < localISODate()) {
        showToast('⚠️ Please select today or a future date!', 'error');
        return;
    }

    const price = parseInt(itemSelect.options[itemSelect.selectedIndex].dataset.price, 10);
    addToCart(item, price, null, quantity);
    checkout({ name, phone, email, date: deliveryDate, type: deliveryType, address, notes });

    event.target.reset();
    document.getElementById('addressGroup').style.display = 'none';
    document.getElementById('orderSummary').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function () {
    const addressGroup = document.getElementById('addressGroup');
    if (addressGroup) addressGroup.style.display = 'none';
});
