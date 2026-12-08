/* CONTACT.JS — contact form, stats animation, contact actions.
   Cart + nav + toast + newsletter logic lives in cart.js / main.js. */

document.addEventListener('DOMContentLoaded', function () {
    setupFormListeners();
    animateStats();
});

function setupFormListeners() {
    const messageInput = document.getElementById('message');
    const charCount = document.getElementById('charCount');

    if (messageInput && charCount) {
        messageInput.addEventListener('input', function () {
            const count = this.value.length;
            charCount.textContent = `${count}/500`;
            if (count > 450) charCount.style.color = '#f44336';
            else if (count > 400) charCount.style.color = '#f5a623';
            else charCount.style.color = 'var(--text-light)';
        });
    }

    const phoneInput = document.getElementById('contactPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function (e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) value = value.slice(0, 10);
            if (value.length > 5) value = value.slice(0, 5) + ' ' + value.slice(5);
            e.target.value = value;
        });
    }
}

function setTemplate(type) {
    const messageInput = document.getElementById('message');
    const subjectSelect = document.getElementById('subject');
    let template = '';

    switch (type) {
        case 'order':
            subjectSelect.value = 'order';
            template = "Hi, I would like to place an order. Can you please help me with:\n\n1. Current availability\n2. Delivery options\n3. Payment methods\n\nThank you!";
            break;
        case 'custom':
            subjectSelect.value = 'custom';
            template = "Hi, I'm interested in ordering a custom cake. I would like to discuss:\n\n• Cake design ideas\n• Flavors and fillings\n• Size and servings\n• Budget and timeline\n\nPlease get back to me. Thanks!";
            break;
        case 'feedback':
            subjectSelect.value = 'feedback';
            template = "Hi, I recently ordered from your bakery and wanted to share my feedback. ";
            break;
    }

    if (messageInput) {
        messageInput.value = template;
        messageInput.dispatchEvent(new Event('input'));
    }
}

function submitContact(event) {
    event.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !subject || !message) {
        showToast('⚠️ Please fill all required fields!', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('⚠️ Please enter a valid email address!', 'error');
        return;
    }

    if (phone) {
        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length !== 10) {
            showToast('⚠️ Please enter a valid 10-digit phone number!', 'error');
            return;
        }
    }

    showToast(`📩 Thank you ${name}! Your message has been sent. We'll reply within 24 hours.`, 'success');

    document.getElementById('contactForm').reset();
    const charCount = document.getElementById('charCount');
    if (charCount) {
        charCount.textContent = '0/500';
        charCount.style.color = 'var(--text-light)';
    }
}

function callNumber(number) {
    window.location.href = `tel:+91${number}`;
}

function sendEmail() {
    window.location.href = 'mailto:hello@sweettreats.in';
}

function openMap() {
    window.open('https://www.google.com/maps/search/?api=1&query=Koramangala+Bengaluru', '_blank');
}

function openSocial(platform) {
    const urls = {
        instagram: 'https://instagram.com/sweettreatsbakery',
        facebook: 'https://facebook.com/sweettreatsbakery',
        twitter: 'https://twitter.com/sweettreatsbakery',
        youtube: 'https://youtube.com/sweettreatsbakery'
    };
    if (urls[platform]) window.open(urls[platform], '_blank');
}

function openWhatsApp() {
    const message = encodeURIComponent("Hi! I'm interested in your bakery products.");
    window.open(`https://wa.me/919150175978?text=${message}`, '_blank');
}

function animateStats() {
    const stats = [
        { element: document.getElementById('happyCustomers'), target: 5000, decimal: false },
        { element: document.getElementById('yearsExperience'), target: 10, decimal: false },
        { element: document.getElementById('ordersDelivered'), target: 15000, decimal: false },
        { element: document.getElementById('rating'), target: 4.9, decimal: true }
    ];

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const stat = stats.find(s => s.element === entry.target);
            if (stat) animateStatValue(stat.element, 0, stat.target, 2000, stat.decimal);
            observer.unobserve(entry.target);   // count up once, not every time it scrolls into view
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => { if (stat.element) observer.observe(stat.element); });
}

function animateStatValue(element, start, end, duration, decimal) {
    if (!element) return;
    const increment = (end - start) / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = decimal ? end.toFixed(1) : end.toLocaleString('en-IN') + '+';
            clearInterval(timer);
        } else {
            element.textContent = decimal ? current.toFixed(1) : Math.floor(current).toLocaleString('en-IN') + '+';
        }
    }, 16);
}
