// app.js

const API_BASE_URL = '/api';

// State
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const sizeFilter = document.getElementById('sizeFilter');
const priceFilter = document.getElementById('priceFilter');
const priceValue = document.getElementById('priceValue');
const searchInput = document.getElementById('searchInput');
const cartCount = document.getElementById('cartCount');
const cartIcon = document.getElementById('cartIcon');

// Chat DOM Elements
const chatHeader = document.getElementById('chatHeader');
const chatBody = document.getElementById('chatBody');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');



// --- Initialization ---
async function init() {
    updateCartCount();
    await fetchProducts();
    renderProducts(products);
    setupEventListeners();
}

// --- Fetch Products ---
async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        products = await response.json();
    } catch (error) {
        console.error("Error fetching products:", error);
        productGrid.innerHTML = "<p>Error loading products. Is the backend running?</p>";
    }
}

// --- Render Products ---
function renderProducts(productsToRender) {
    productGrid.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productGrid.innerHTML = "<p>No products found matching your filters.</p>";
        return;
    }

    productsToRender.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image_url}" alt="${product.name}" class="product-img" onerror="this.src='/static/images/placeholder.png'">
            <div class="product-title">${product.name}</div>
            <div class="product-size">Size: ${product.size}</div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <button class="add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        productGrid.appendChild(card);
    });
}

// --- Filtering logic ---
function applyFilters() {
    const size = sizeFilter.value;
    const maxPrice = parseFloat(priceFilter.value);
    const search = searchInput.value.toLowerCase();

    const filtered = products.filter(p => {
        const sizeMatch = size === 'all' || p.size === size;
        const priceMatch = p.price <= maxPrice;
        const searchMatch = p.name.toLowerCase().includes(search);
        return sizeMatch && priceMatch && searchMatch;
    });

    renderProducts(filtered);
}

// --- Cart Logic ---
function addToCart(productId) {
    const existingItem = cart.find(item => item.product_id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ product_id: productId, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    showToast("Item added to cart!", "success");
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;
}



// --- Chat Logic ---
function toggleChat() {
    chatBody.classList.toggle('collapsed');
}

function addMessageToChat(message, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `msg ${sender}-msg`;
    msgDiv.innerText = message;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function handleSendChat() {
    const text = chatInput.value.trim();
    if (!text) return;

    addMessageToChat(text, 'user');
    chatInput.value = '';

    try {
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        });
        
        const data = await response.json();
        addMessageToChat(data.response, 'ai');
    } catch (error) {
        addMessageToChat("Error connecting to AI.", 'ai');
    }
}

// --- Event Listeners ---
function setupEventListeners() {
    // Filters
    sizeFilter.addEventListener('change', applyFilters);
    priceFilter.addEventListener('input', (e) => {
        priceValue.innerText = `$${e.target.value}`;
        applyFilters();
    });
    searchInput.addEventListener('input', applyFilters);

    // Cart
    cartIcon.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });

    // Chat
    chatHeader.addEventListener('click', toggleChat);
    sendChatBtn.addEventListener('click', handleSendChat);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendChat();
    });
    
    // Initial state for chat (collapsed)
    chatBody.classList.add('collapsed');
}

// Run
document.addEventListener('DOMContentLoaded', init);
