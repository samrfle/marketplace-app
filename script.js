// script.js
const tg = window.Telegram.WebApp;
tg.expand();

let userData = {};
let services = [];

// Initialize WebApp
tg.ready();

// Get user data from bot
async function getUserData() {
    tg.sendData(JSON.stringify({ action: 'get_user' }));
}

// Listen for bot messages
tg.onEvent('webAppData', (data) => {
    const response = JSON.parse(data);
    if (response.user_id) {
        userData = response;
        updateUI();
    }
    if (response.services) {
        services = response.services;
        displayServices(services);
    }
});

// Request services on load
tg.sendData(JSON.stringify({ action: 'get_services' }));

// Update UI with user data
function updateUI() {
    document.getElementById('balance').textContent = userData.balance || 0;
    document.getElementById('profileName').textContent = userData.full_name || 'User';
    document.getElementById('profileUsername').textContent = userData.username ? '@' + userData.username : '';
    document.getElementById('profileRating').textContent = userData.rating || '0.0';
    document.getElementById('profileBalance').textContent = userData.balance || 0;
}

// Page navigation
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageName).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    if (pageName === 'profile') {
        loadMyServices();
    }
    if (pageName === 'orders') {
        loadOrders();
    }
}

// Display services
function displayServices(servicesList) {
    const container = document.getElementById('servicesList');
    container.innerHTML = '';
    
    servicesList.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.onclick = () => showService(service.id);
        
        card.innerHTML = `
            <div class="service-header">
                <span class="service-title">${service.title}</span>
                <span class="service-price">₹${service.price}</span>
            </div>
            <div class="service-seller">
                <i class="fas fa-user-circle"></i>
                <span>${service.seller.name} ${service.seller.rating > 0 ? '⭐' + service.seller.rating : ''}</span>
            </div>
            <div class="service-description">${service.description.substring(0, 100)}...</div>
            <div class="service-footer">
                <span class="service-tag">${service.category}</span>
                <span><i class="fas fa-clock"></i> ${service.delivery_time}</span>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Filter by category
function filterCategory(category) {
    document.querySelectorAll('.category').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (category === 'all') {
        displayServices(services);
    } else {
        const filtered = services.filter(s => s.category === category);
        displayServices(filtered);
    }
}

// Search services
function searchServices(query) {
    if (!query) {
        displayServices(services);
        return;
    }
    
    const filtered = services.filter(s => 
        s.title.toLowerCase().includes(query.toLowerCase()) ||
        s.description.toLowerCase().includes(query.toLowerCase())
    );
    displayServices(filtered);
}

// Add new service
function addService() {
    const service = {
        title: document.getElementById('title').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        delivery_time: document.getElementById('delivery').value
    };
    
    tg.sendData(JSON.stringify({
        action: 'add_service',
        service: service
    }));
    
    tg.showAlert('Service added successfully! Waiting for admin approval.');
    showPage('marketplace');
}

// Load my services
function loadMyServices() {
    const myServices = services.filter(s => s.seller_id === userData.user_id);
    const container = document.getElementById('myServicesList');
    container.innerHTML = '';
    
    myServices.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `
            <div class="service-header">
                <span class="service-title">${service.title}</span>
                <span class="service-price">₹${service.price}</span>
            </div>
            <div class="service-footer">
                <span class="service-tag">${service.status || 'Pending'}</span>
                <span>Views: ${service.views || 0}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

// Load orders
function loadOrders() {
    const container = document.getElementById('ordersList');
    container.innerHTML = '<p class="empty">No orders yet</p>';
}

// Filter orders
function filterOrders(status) {
    document.querySelectorAll('.order-tab').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

// Initialize
getUserData();
