import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from backend.database import engine, Base, get_db
from backend.models import User, Restaurant, MenuItem, Order, OrderItem
from backend.schemas import (
    UserCreate, UserLogin, UserOut, Token,
    RestaurantOut, MenuItemOut, MenuItemCreate, MenuItemUpdate,
    OrderCreate, OrderOut, OrderStatusUpdate
)
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user

# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Food Delivery API", version="1.0.0")

# Setup CORS middleware
# React dev server usually runs on http://localhost:5173 or http://localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Authentication Endpoints ---

@app.post("/api/auth/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_pwd = get_password_hash(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        hashed_password=hashed_pwd,
        role=user_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login")
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == credentials.email).first()
    if not db_user or not verify_password(credentials.password, db_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": db_user.email, "role": db_user.role})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": db_user.id,
            "name": db_user.name,
            "email": db_user.email,
            "role": db_user.role
        }
    }

# --- Public Restaurant & Menu Endpoints ---

@app.get("/api/restaurants", response_model=List[RestaurantOut])
def get_restaurants(db: Session = Depends(get_db)):
    return db.query(Restaurant).all()

@app.get("/api/restaurants/{restaurant_id}/menu", response_model=List[MenuItemOut])
def get_menu(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )
    return db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id).all()

# --- Authorized Order Endpoints (Customer) ---

@app.post("/api/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def place_order(order_in: OrderCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can place orders"
        )
    
    # Verify restaurant exists
    restaurant = db.query(Restaurant).filter(Restaurant.id == order_in.restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )
    
    # Create Order
    db_order = Order(
        restaurant_id=order_in.restaurant_id,
        customer_email=current_user.email,
        delivery_address=order_in.delivery_address,
        delivery_phone=order_in.delivery_phone,
        total_price=order_in.total_price,
        status="Pending"
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    
    # Add Order Items
    for item in order_in.items:
        # Verify menu item exists
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item {item.menu_item_id} not found"
            )
            
        db_item = OrderItem(
            order_id=db_order.id,
            menu_item_id=item.menu_item_id,
            quantity=item.quantity,
            price=item.price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_order)
    return db_order

@app.get("/api/orders/{order_id}", response_model=OrderOut)
def get_order(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Authorize: user must be customer who placed it or restaurant owner who owns the restaurant
    # For simplicity, if role is restaurant, we verify restaurant_id, but let's check roles
    if current_user.role == "customer" and order.customer_email != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order"
        )
    # We could restrict restaurant owners to only view their own restaurant's orders
    
    return order

# --- Authorized Restaurant CRUD Endpoints (Restaurant Owner) ---

@app.post("/api/restaurants/{restaurant_id}/menu", response_model=MenuItemOut, status_code=status.HTTP_201_CREATED)
def add_menu_item(restaurant_id: int, item_in: MenuItemCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can modify menus"
        )
    
    # Verify restaurant exists
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )
        
    db_item = MenuItem(
        restaurant_id=restaurant_id,
        name=item_in.name,
        description=item_in.description,
        price=item_in.price,
        image_path=item_in.image_path
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@app.put("/api/menu-items/{item_id}", response_model=MenuItemOut)
def update_menu_item(item_id: int, item_in: MenuItemUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can modify menus"
        )
        
    db_item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
        
    for key, value in item_in.dict(exclude_unset=True).items():
        setattr(db_item, key, value)
        
    db.commit()
    db.refresh(db_item)
    return db_item

@app.delete("/api/menu-items/{item_id}")
def delete_menu_item(item_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can modify menus"
        )
        
    db_item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )
        
    db.delete(db_item)
    db.commit()
    return {"message": "Menu item deleted successfully"}

# --- Authorized Restaurant Order Processing Endpoints (Restaurant Owner) ---

@app.get("/api/restaurants/{restaurant_id}/orders", response_model=List[OrderOut])
def get_restaurant_orders(restaurant_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can view incoming orders"
        )
    
    # Return all orders containing items from this restaurant (we assumed single-restaurant orders)
    return db.query(Order).filter(Order.restaurant_id == restaurant_id).order_by(Order.created_at.desc()).all()

@app.put("/api/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: int, status_update: OrderStatusUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "restaurant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can update order statuses"
        )
        
    db_order = db.query(Order).filter(Order.id == order_id).first()
    if not db_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
        
    db_order.status = status_update.status
    db.commit()
    db.refresh(db_order)
    return db_order
