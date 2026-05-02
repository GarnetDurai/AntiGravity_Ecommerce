from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List
import uuid

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")

# Allow frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Product(BaseModel):
    id: int
    name: str
    price: float
    image_url: str
    image_path: str
    category: str
    size: str

class ChatMessage(BaseModel):
    message: str

class CartItem(BaseModel):
    product_id: int
    quantity: int

class ShippingAddress(BaseModel):
    fullName: str
    address: str
    city: str
    zipCode: str

class CheckoutData(BaseModel):
    cart: List[CartItem]
    shipping: ShippingAddress
    card_number: str
    expiry: str
    cvv: str

# Use generated images
products = [
    Product(id=1, name="Classic White T-Shirt", price=15.99, image_url="/static/images/white_tshirt.png", image_path="static/images/white_tshirt.png", category="Shirts", size="M"),
    Product(id=2, name="Blue Denim Jeans", price=45.50, image_url="/static/images/denim_jeans.png", image_path="static/images/denim_jeans.png", category="Pants", size="L"),
    Product(id=3, name="Black Hoodie", price=35.00, image_url="/static/images/black_hoodie.png", image_path="static/images/black_hoodie.png", category="Outerwear", size="XL"),
    Product(id=4, name="Summer Dress", price=28.99, image_url="/static/images/summer_dress.png", image_path="static/images/summer_dress.png", category="Dresses", size="S"),
    Product(id=5, name="Running Sneakers", price=65.00, image_url="/static/images/running_sneakers.png", image_path="static/images/running_sneakers.png", category="Shoes", size="M"),
    Product(id=6, name="Leather Jacket", price=120.00, image_url="/static/images/leather_jacket.png", image_path="static/images/leather_jacket.png", category="Outerwear", size="L"),
]

@app.get("/api/products", response_model=List[Product])
def get_products():
    return products

@app.post("/api/chat")
def chat(message: ChatMessage):
    user_msg = message.message.lower()
    if "order" in user_msg:
        return {"response": "Your order is currently being processed and will be shipped soon. You can track it in the 'My Orders' section."}
    elif "clothing" in user_msg or "have" in user_msg:
        product_names = [p.name for p in products]
        return {"response": f"We have a wide variety of clothing including: {', '.join(product_names)}."}
    else:
        return {"response": "I'm your AI assistant! I can help you find products or check your order status. How can I help you today?"}

@app.post("/api/checkout")
def checkout(data: CheckoutData):
    # Simulate payment processing
    if not data.cart:
        return {"success": False, "message": "Cart is empty."}
    if not data.card_number or not data.expiry or not data.cvv:
         return {"success": False, "message": "Invalid card details."}
         
    # Calculate total server-side
    total = 0.0
    product_dict = {p.id: p for p in products}
    for item in data.cart:
        product = product_dict.get(item.product_id)
        if product:
            total += product.price * item.quantity
            
    order_id = str(uuid.uuid4())
    
    return {
        "success": True, 
        "message": "Payment successful! Your order has been placed.",
        "order_id": order_id,
        "total_paid": total
    }

app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
