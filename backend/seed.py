import os
import pymysql
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Load env
load_dotenv()

# We need to first connect to MySQL server without a database name to create the database if it doesn't exist
db_url = os.getenv("DATABASE_URL", "mysql+pymysql://root:@localhost:3306/food_delivery_db")

# Parse connection params to connect to MySQL server base
# E.g. mysql+pymysql://root:password@localhost:3306/food_delivery_db
import re
match = re.match(r"mysql\+pymysql://([^:]*):([^@]*)@([^/:]+):?(\d*)/?.*", db_url)
if match:
    user, password, host, port = match.groups()
    port = int(port) if port else 3306
else:
    # Default fallback
    user, password, host, port = "root", "", "localhost", 3306

print(f"Connecting to MySQL server at {host}:{port} as user '{user}'...")

try:
    # Connect using pymysql directly to create the database
    conn = pymysql.connect(
        host=host,
        user=user,
        password=password,
        port=port
    )
    cursor = conn.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS food_delivery_db")
    conn.commit()
    cursor.close()
    conn.close()
    print("Database 'food_delivery_db' verified/created successfully.")
except Exception as e:
    print(f"Error creating database: {e}")
    print("Please verify your MySQL server is running and credentials in backend/.env are correct.")
    # Exit or continue and let SQLAlchemy try
    import sys
    sys.exit(1)

# Now import Base and models to build schema and seed
from backend.database import engine, SessionLocal, Base
from backend.models import User, Restaurant, MenuItem
from backend.auth import get_password_hash

# Create tables
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
print("Database tables created successfully.")

db = SessionLocal()

try:
    # 1. Seed Users
    customer_pwd = get_password_hash("password123")
    restaurant_pwd = get_password_hash("password123")
    
    test_customer = User(
        name="John Doe",
        email="customer@test.com",
        hashed_password=customer_pwd,
        role="customer"
    )
    
    test_restaurant = User(
        name="Burger Bistro Owner",
        email="restaurant@test.com",
        hashed_password=restaurant_pwd,
        role="restaurant"
    )
    
    db.add(test_customer)
    db.add(test_restaurant)
    
    # 2. Seed Restaurants
    restaurants = [
        Restaurant(
            id=1,
            name="Burger Bistro",
            cuisine="Burgers & Shakes",
            rating=4.8,
            delivery_time="15-25 min",
            image_path="/assets/burger.png"
        ),
        Restaurant(
            id=2,
            name="Bella Italia",
            cuisine="Authentic Pizza & Pasta",
            rating=4.7,
            delivery_time="20-35 min",
            image_path="/assets/pizza.png"
        ),
        Restaurant(
            id=3,
            name="Sakura Sushi",
            cuisine="Premium Sushi Platters",
            rating=4.9,
            delivery_time="25-40 min",
            image_path="/assets/sushi.png"
        ),
        Restaurant(
            id=4,
            name="The Green Garden",
            cuisine="Healthy Bowls & Salads",
            rating=4.6,
            delivery_time="10-20 min",
            image_path="/assets/salad.png"
        ),
        Restaurant(
            id=5,
            name="El Taco Loco",
            cuisine="Mexican Street Tacos",
            rating=4.5,
            delivery_time="15-30 min",
            image_path="/assets/tacos.png"
        ),
        Restaurant(
            id=6,
            name="Sweet Dreams Bakery",
            cuisine="Gourmet Pastries & Donuts",
            rating=4.8,
            delivery_time="20-30 min",
            image_path="/assets/bakery.png"
        )
    ]
    
    for r in restaurants:
        db.add(r)
    
    db.commit() # Commit to get restaurant IDs
    
    # 3. Seed Menu Items
    menu_items = [
        # Burger Bistro
        MenuItem(restaurant_id=1, name="Classic Cheeseburger", description="Angus beef patty, cheddar, lettuce, tomato, house sauce", price=9.99, image_path="/assets/burger.png"),
        MenuItem(restaurant_id=1, name="Bacon Double Smash", description="Two smashed beef patties, double bacon, American cheese", price=12.99, image_path="/assets/burger.png"),
        MenuItem(restaurant_id=1, name="Truffle Fries", description="Crispy golden fries tossed in truffle oil and parmesan", price=5.49, image_path="/assets/burger.png"),
        MenuItem(restaurant_id=1, name="Chocolate Shake", description="Creamy dark chocolate shake with whipped cream", price=4.99, image_path="/assets/burger.png"),
        
        # Bella Italia
        MenuItem(restaurant_id=2, name="Margherita Pizza", description="Fresh mozzarella, tomato sauce, basil, extra virgin olive oil", price=11.99, image_path="/assets/pizza.png"),
        MenuItem(restaurant_id=2, name="Pepperoni Piccante", description="Spicy pepperoni, mozzarella, chili flakes, tomato sauce", price=13.99, image_path="/assets/pizza.png"),
        MenuItem(restaurant_id=2, name="Fettuccine Alfredo", description="Creamy garlic alfredo sauce, parmesan, mushrooms", price=12.49, image_path="/assets/pizza.png"),
        MenuItem(restaurant_id=2, name="Tiramisu", description="Classic Italian dessert with coffee-soaked ladyfingers and mascarpone", price=6.49, image_path="/assets/pizza.png"),
        
        # Sakura Sushi
        MenuItem(restaurant_id=3, name="Signature Sushi Roll Platter", description="12 pieces of assorted premium rolls (California, Spicy Tuna, Dragon)", price=18.99, image_path="/assets/sushi.png"),
        MenuItem(restaurant_id=3, name="Salmon Nigiri", description="5 pieces of fresh Atlantic salmon over seasoned rice", price=10.99, image_path="/assets/sushi.png"),
        MenuItem(restaurant_id=3, name="Pork Gyoza", description="Pan-seared Japanese dumplings with dipping sauce", price=6.99, image_path="/assets/sushi.png"),
        
        # The Green Garden
        MenuItem(restaurant_id=4, name="Avocado Quinoa Bowl", description="Organic quinoa, fresh avocado, cherry tomatoes, spinach, lemon dressing", price=10.49, image_path="/assets/salad.png"),
        MenuItem(restaurant_id=4, name="Harvest Goat Cheese Salad", description="Mixed greens, goat cheese, walnuts, apples, balsamic glaze", price=9.99, image_path="/assets/salad.png"),
        MenuItem(restaurant_id=4, name="Superfood Green Smoothie", description="Kale, spinach, banana, pineapple, almond milk", price=5.99, image_path="/assets/salad.png"),
        
        # El Taco Loco
        MenuItem(restaurant_id=5, name="Carne Asada Tacos (3x)", description="Grilled steak, onions, cilantro, salsa verde, fresh corn tortillas", price=9.49, image_path="/assets/tacos.png"),
        MenuItem(restaurant_id=5, name="Chicken Quesadilla", description="Shredded chicken, Monterey jack, guacamole, sour cream", price=8.99, image_path="/assets/tacos.png"),
        MenuItem(restaurant_id=5, name="Churros with Dulce de Leche", description="Crispy fried dough pastry dusted with cinnamon sugar", price=4.99, image_path="/assets/tacos.png"),
        
        # Sweet Dreams Bakery
        MenuItem(restaurant_id=6, name="Assorted Gourmet Donuts (6x)", description="Glazed, chocolate sprinkle, maple bacon, red velvet", price=11.99, image_path="/assets/bakery.png"),
        MenuItem(restaurant_id=6, name="Red Velvet Cupcake", description="Rich red velvet sponge with cream cheese frosting", price=3.49, image_path="/assets/bakery.png"),
        MenuItem(restaurant_id=6, name="Macaron Box (6x)", description="French macarons in vanilla, pistachio, raspberry, chocolate", price=9.99, image_path="/assets/bakery.png")
    ]
    
    for item in menu_items:
        db.add(item)
        
    db.commit()
    print("Database seeded with users, restaurants, and menu items successfully!")
finally:
    db.close()
