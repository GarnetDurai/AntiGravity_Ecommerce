const API_BASE_URL = '/api';
const paymentForm = document.getElementById('paymentForm');
const successMessage = document.getElementById('successMessage');

async function handleCheckout(e) {
    e.preventDefault();
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        showToast("Your cart is empty!", "error");
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        return;
    }

    const checkoutData = {
        cart: cart,
        shipping: {
            fullName: document.getElementById('fullName').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            zipCode: document.getElementById('zipCode').value
        },
        card_number: document.getElementById('cardNumber').value,
        expiry: document.getElementById('expiry').value,
        cvv: document.getElementById('cvv').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/checkout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(checkoutData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            paymentForm.style.display = 'none';
            successMessage.style.display = 'block';
            successMessage.innerHTML = `
                <h3>${result.message}</h3>
                <p>Order ID: <strong>${result.order_id}</strong></p>
                <p>Total Paid: $${result.total_paid.toFixed(2)}</p>
                <button onclick="window.location.href='index.html'" class="checkout-btn" style="margin-top: 20px;">Return to Shop</button>
            `;
            localStorage.removeItem('cart');
        } else {
            showToast("Checkout failed: " + result.message, "error");
        }
    } catch (error) {
        showToast("Error connecting to server for checkout.", "error");
    }
}

paymentForm.addEventListener('submit', handleCheckout);
