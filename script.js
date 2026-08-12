// Iterative development note:
// The cart logic was refined across multiple passes to preserve quantity state,
// prevent DOM card removal during skip actions, and validate cart state before booking.

const servicesData = [
    { id: 1, name: 'Wash & Fold', price: 10.00, image: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=200&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Dry Cleaning', price: 15.00, image: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=200&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Steam Ironing', price: 5.00, image: 'https://images.unsplash.com/photo-1489274495757-95c7c837b101?w=200&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Stain Removal', price: 12.00, image: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=200&auto=format&fit=crop&q=60' }
];

let cart = {};

const servicesContainer = document.getElementById('servicesContainer');
const addedItemsList = document.getElementById('addedItemsList');
const emptyCartMsg = document.getElementById('emptyCartMsg');
const totalAmountEl = document.getElementById('totalAmount');
const logoutBtn = document.getElementById('logoutBtn');
const bookingForm = document.getElementById('bookingForm');
const addToCartBtn = document.getElementById('addToCartBtn');
const quickBookBtn = document.getElementById('quickBookBtn');
const notification = document.getElementById('notification');

function renderServices() {
    servicesContainer.innerHTML = '';
    servicesData.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `
            <img src="${service.image}" alt="${service.name}">
            <div class="service-title">${service.name}</div>
            <div class="service-price">$${service.price.toFixed(2)}</div>
            <div class="service-actions">
                <button class="btn-skip" onclick="handleSkipItem(${service.id})">Skip Item</button>
                <button class="btn-add" onclick="handleAddItem(${service.id})">Add Item</button>
            </div>
        `;
        servicesContainer.appendChild(card);
    });
}

function handleAddItem(id) {
    cart[id] = (cart[id] || 0) + 1;
    updateCartUI();
    showNotification('Service added to cart successfully.', false);
}

function handleSkipItem(id) {
    // Fix: skip should reduce quantity, not remove the service card from the DOM.
    // This keeps the item available to be added again later.
    if (cart[id] && cart[id] > 0) {
        cart[id] -= 1;
        if (cart[id] === 0) {
            delete cart[id];
        }
    }

    updateCartUI();
}

function calculateTotal() {
    return Object.keys(cart).reduce((total, id) => {
        const service = servicesData.find(s => s.id === parseInt(id));
        return total + (service ? service.price * cart[id] : 0);
    }, 0);
}

function updateCartUI() {
    addedItemsList.innerHTML = '';
    const itemIds = Object.keys(cart);

    if (itemIds.length === 0) {
        emptyCartMsg.style.display = 'block';
    } else {
        emptyCartMsg.style.display = 'none';
        itemIds.forEach(id => {
            const service = servicesData.find(s => s.id === parseInt(id));
            const count = cart[id];
            
            const li = document.createElement('li');
            li.className = 'added-item';
            li.innerHTML = `
                <span>${service.name} (x${count})</span>
                <span>$${(service.price * count).toFixed(2)}</span>
            `;
            addedItemsList.appendChild(li);
        });
    }

    const grandTotal = calculateTotal();
    totalAmountEl.innerText = `$${grandTotal.toFixed(2)}`;
}

function processBookingRequest(formData) {
    return new Promise((resolve, reject) => {
        const grandTotal = calculateTotal();
        
        if (grandTotal === 0) {
            reject('Please add at least one service before booking!');
            return;
        }

        setTimeout(() => {
            resolve({
                status: 'SUCCESS',
                message: `Thank you ${formData.name}! Your order totaling $${grandTotal.toFixed(2)} was successfully placed.`
            });
        }, 1500);
    });
}

function showNotification(msg, isError = false) {
    notification.style.display = 'block';
    notification.style.backgroundColor = isError ? '#f8d7da' : '#d4edda';
    notification.style.color = isError ? '#721c24' : '#155724';
    notification.innerText = msg;
}

logoutBtn.addEventListener('click', () => {
    cart = {};
    updateCartUI();
    alert('User logged out successfully.');
    document.getElementById('userDisplay').innerText = 'Guest';
});

addToCartBtn.addEventListener('click', () => {
    const total = calculateTotal();
    if (total === 0) {
        showNotification('Please select a service before adding to the cart.', true);
        return;
    }

    showNotification(`Cart ready. Current total: $${total.toFixed(2)}`, false);
});

quickBookBtn.addEventListener('click', () => {
    const total = calculateTotal();
    if (total === 0) {
        showNotification('Please add at least one service before booking.', true);
        return;
    }

    bookingForm.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('fullName').focus();
});

bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const submitBtn = document.getElementById('bookNowSubmitBtn');
    submitBtn.innerText = 'Processing...';
    submitBtn.disabled = true;

    const formData = {
        name: document.getElementById('fullName').value,
        email: document.getElementById('email').value
    };

    processBookingRequest(formData)
        .then(response => {
            showNotification(response.message, false);
            cart = {};
            updateCartUI();
            bookingForm.reset();
        })
        .catch(error => {
            showNotification(error, true);
        })
        .finally(() => {
            submitBtn.innerText = 'Book Now';
            submitBtn.disabled = false;
        });
});

window.addEventListener('DOMContentLoaded', () => {
    renderServices();
    updateCartUI();
});