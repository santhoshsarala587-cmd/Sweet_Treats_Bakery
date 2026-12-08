/* CUSTOM-CAKE.JS — file upload preview, price estimator, form submit.
   Cart + nav + toast logic lives in cart.js / main.js. */

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 5;

document.addEventListener('DOMContentLoaded', function () {
    setupFileUpload();
    setupPriceEstimator();
    setMinDate();
});

function setupFileUpload() {
    const fileInput = document.getElementById('fileInput');
    const preview = document.getElementById('filePreview');
    if (!fileInput) return;

    fileInput.addEventListener('change', function () {
        preview.innerHTML = '';

        const files = Array.from(this.files).slice(0, MAX_FILES);
        if (this.files.length > MAX_FILES) {
            showToast(`⚠️ Only the first ${MAX_FILES} images will be used.`, 'error');
        }

        files.forEach(file => {
            if (!file.type.startsWith('image/')) {
                showToast(`⚠️ "${file.name}" isn't an image and was skipped.`, 'error');
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                showToast(`⚠️ "${file.name}" is over 5MB and was skipped.`, 'error');
                return;
            }

            if (!preview) return;
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.alt = file.name;
                preview.appendChild(img);
            };
            reader.readAsDataURL(file);
        });
    });
}

function setupPriceEstimator() {
    const sizeSelect = document.getElementById('cakeSize');
    const tiersSelect = document.getElementById('tiers');
    const dietaryCheckboxes = ['eggless', 'vegan', 'glutenFree', 'sugarFree', 'nutFree']
        .map(id => document.getElementById(id));

    function updateEstimator() {
        let basePrice = 1200;
        let designCost = 500;
        let dietaryCost = 0;

        if (sizeSelect && sizeSelect.value === '1.5kg') basePrice = 1600;
        else if (sizeSelect && sizeSelect.value === '2kg') basePrice = 2000;
        else if (sizeSelect && sizeSelect.value === '3kg') basePrice = 2800;

        if (tiersSelect && tiersSelect.value === 'two') designCost = 800;
        else if (tiersSelect && tiersSelect.value === 'three') designCost = 1200;

        dietaryCheckboxes.forEach(cb => { if (cb && cb.checked) dietaryCost += 100; });

        document.getElementById('baseCost').textContent = `₹${basePrice.toLocaleString('en-IN')}`;
        document.getElementById('designCost').textContent = `₹${designCost.toLocaleString('en-IN')}`;
        document.getElementById('dietaryCost').textContent = `₹${dietaryCost.toLocaleString('en-IN')}`;
        document.getElementById('estimatedTotal').textContent = `₹${(basePrice + designCost + dietaryCost).toLocaleString('en-IN')}`;
    }

    if (sizeSelect) sizeSelect.addEventListener('change', updateEstimator);
    if (tiersSelect) tiersSelect.addEventListener('change', updateEstimator);
    dietaryCheckboxes.forEach(cb => { if (cb) cb.addEventListener('change', updateEstimator); });
}

function setMinDate() {
    const dateInput = document.getElementById('deliveryDate');
    if (dateInput) {
        dateInput.min = localISODate();
        // Custom cakes need lead time, so default to 3 days from now.
        const soon = new Date();
        soon.setDate(soon.getDate() + 3);
        dateInput.value = localISODate(soon);
    }
}

function submitCustomOrder(event) {
    event.preventDefault();

    const name = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const occasion = document.getElementById('occasion').value;
    const size = document.getElementById('cakeSize').value;
    const flavour = document.getElementById('flavour').value;
    const theme = document.getElementById('theme').value.trim();
    const deliveryDate = document.getElementById('deliveryDate').value;

    if (!name || !phone || !email || !occasion || !size || !flavour || !theme || !deliveryDate) {
        showToast('⚠️ Please fill all required fields!', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('⚠️ Please enter a valid email address!', 'error');
        return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        showToast('⚠️ Please enter a valid mobile number!', 'error');
        return;
    }

    if (deliveryDate < localISODate()) {
        showToast('⚠️ Please select a valid future date!', 'error');
        return;
    }

    showToast(`🎂 Thank you ${name}! Your custom cake request has been submitted. We'll contact you at ${phone} within 2 hours.`, 'success');

    document.getElementById('customForm').reset();
    document.getElementById('filePreview').innerHTML = '';
    setMinDate();

    // Reset estimator display
    document.getElementById('baseCost').textContent = '₹1,200';
    document.getElementById('designCost').textContent = '₹500';
    document.getElementById('dietaryCost').textContent = '₹0';
    document.getElementById('estimatedTotal').textContent = '₹1,700';
}
