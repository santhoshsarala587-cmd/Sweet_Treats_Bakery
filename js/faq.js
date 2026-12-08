/* FAQ.JS — accordion, category filter, star rating, review submission.
   Cart + nav + toast logic lives in cart.js / main.js. */

let currentRating = 0;

function toggleFAQ(button) {
    const item = button.closest('.faq-item');
    const isOpen = item.classList.contains('active');

    document.querySelectorAll('.faq-item.active').forEach(openItem => {
        openItem.classList.remove('active');
    });

    if (!isOpen) {
        item.classList.add('active');
    }
}

function filterFAQ(category, button) {
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.toggle('hidden', category !== 'all' && item.dataset.category !== category);
    });
}

function setRating(rating) {
    currentRating = rating;
    document.getElementById('ratingValue').value = rating;
    document.querySelectorAll('.rating-stars i').forEach((star, index) => {
        star.className = index < rating ? 'fas fa-star' : 'far fa-star';
    });
    document.getElementById('ratingText').textContent = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating];
}

function submitReview(event) {
    event.preventDefault();

    const name = document.getElementById('reviewName').value.trim();
    const review = document.getElementById('reviewText').value.trim();
    const product = document.getElementById('reviewProduct').value;

    if (!currentRating) {
        showToast('Please select a rating.', 'error');
        return;
    }
    if (!name || !review) {
        showToast('Please fill in your name and review.', 'error');
        return;
    }

    const stars = Array.from({ length: 5 }, (_, index) =>
        `<i class="${index < currentRating ? 'fas' : 'far'} fa-star"></i>`).join('');

    const card = document.createElement('article');
    card.className = 'review-card';
    card.innerHTML = `<div class="review-card-header"><div class="reviewer-info"><div class="reviewer-avatar"></div><div><h4></h4><div class="review-rating star-row">${stars}</div></div></div></div><div class="review-content"><p></p><span class="review-product"></span></div>`;

    card.querySelector('.reviewer-avatar').textContent = name.charAt(0).toUpperCase();
    card.querySelector('h4').textContent = name;
    card.querySelector('.review-content p').textContent = `"${review}"`;
    card.querySelector('.review-product').textContent = `Ordered: ${product}`;

    document.getElementById('reviewsList').prepend(card);

    event.target.reset();
    setRating(0);
    document.getElementById('ratingText').textContent = 'Select a rating';
    document.getElementById('reviewCharCount').textContent = '0/500';

    showToast('Thank you! Your review has been posted.', 'success');
}

document.addEventListener('DOMContentLoaded', () => {
    const reviewText = document.getElementById('reviewText');
    if (reviewText) {
        reviewText.addEventListener('input', event => {
            document.getElementById('reviewCharCount').textContent = `${event.target.value.length}/500`;
        });
    }
});
