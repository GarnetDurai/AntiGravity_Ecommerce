const API_BASE_URL = '/api';
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];

const cartList = document.getElementById('cartList');
const subtotalAmount = document.getElementById('subtotalAmount');
const totalAmount = document.getElementById('totalAmount');
const cartCount = document.getElementById('cartCount');
const shippingAmount = document.getElementById('shippingAmount');

async function initCart() {
    updateCartCount();
    await fetchProducts();
    renderCart();
}

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        products = await response.json();
    } catch (error) {
        console.error("Error fetching products:", error);
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;
}

function renderCart() {
    cartList.innerHTML = '';
    let subtotal = 0;

    if (cart.length === 0) {
        cartList.innerHTML = '<p>Your cart is empty.</p>';
        subtotalAmount.innerText = '$0.00';
        shippingAmount.innerText = '$0.00';
        totalAmount.innerText = '$0.00';
        return;
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.product_id);
        if (product) {
            subtotal += product.price * item.quantity;
            const itemRow = document.createElement('div');
            itemRow.className = 'cart-item';
            itemRow.innerHTML = `
                <img src="${product.image_url}" alt="${product.name}" class="cart-item-img" onerror="this.src='/static/images/placeholder.png'">
                <div class="cart-item-info">
                    <h4>${product.name}</h4>
                    <p>Size: ${product.size}</p>
                    <p class="cart-item-price">$${product.price.toFixed(2)}</p>
                </div>
                <div class="cart-item-actions">
                    <div class="qty-selector">
                        <button onclick="updateQty(${product.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQty(${product.id}, 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeItem(${product.id})">🗑️</button>
                </div>
            `;
            cartList.appendChild(itemRow);
        }
    });

    subtotalAmount.innerText = `$${subtotal.toFixed(2)}`;
    shippingAmount.innerText = '$5.00';
    totalAmount.innerText = `$${(subtotal + 5.00).toFixed(2)}`; // Adding $5 shipping
}

function updateQty(productId, change) {
    const item = cart.find(i => i.product_id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.product_id !== productId);
        }
        saveCart();
        updateCartCount();
        renderCart();
    }
}

function removeItem(productId) {
    cart = cart.filter(i => i.product_id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

document.addEventListener('DOMContentLoaded', initCart);
