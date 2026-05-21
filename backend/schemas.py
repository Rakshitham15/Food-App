from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from decimal import Decimal
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# --- User Schemas ---
class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: str = Field(..., pattern="^(customer|restaurant)$")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- MenuItem Schemas ---
class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: Decimal
    image_path: str

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[Decimal] = None
    image_path: Optional[str] = None

class MenuItemOut(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: Optional[str] = None
    price: Decimal
    image_path: str

    class Config:
        from_attributes = True

# --- Restaurant Schemas ---
class RestaurantOut(BaseModel):
    id: int
    name: str
    cuisine: str
    rating: Decimal
    delivery_time: str
    image_path: str

    class Config:
        from_attributes = True

# --- OrderItem Schemas ---
class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int
    price: Decimal

class OrderItemOut(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    price: Decimal
    menu_item: MenuItemOut

    class Config:
        from_attributes = True

# --- Order Schemas ---
class OrderCreate(BaseModel):
    restaurant_id: int
    delivery_address: str
    delivery_phone: str
    total_price: Decimal
    items: List[OrderItemCreate]

class OrderOut(BaseModel):
    id: int
    restaurant_id: int
    customer_email: str
    delivery_address: str
    delivery_phone: str
    total_price: Decimal
    status: str
    created_at: datetime
    items: List[OrderItemOut]
    restaurant: RestaurantOut

    class Config:
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Pending|Preparing|Delivering|Delivered|Rejected)$")
