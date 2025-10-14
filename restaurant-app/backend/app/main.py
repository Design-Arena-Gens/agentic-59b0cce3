from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime, date, time
from typing import List, Optional

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class Restaurant(BaseModel):
    id: int
    name: str
    cuisine: str
    location: str
    rating: float
    image_url: str
    description: str

class BookingRequest(BaseModel):
    restaurant_id: int
    date: str
    time: str
    guests: int
    name: str
    email: str
    phone: str

class Booking(BaseModel):
    id: int
    restaurant_id: int
    date: str
    time: str
    guests: int
    name: str
    email: str
    phone: str
    confirmation_number: str

restaurants_db = [
    {
        "id": 1,
        "name": "The Golden Spoon",
        "cuisine": "French",
        "location": "Downtown",
        "rating": 4.8,
        "image_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
        "description": "Fine dining French restaurant with an extensive wine list"
    },
    {
        "id": 2,
        "name": "Sakura Sushi",
        "cuisine": "Japanese",
        "location": "Midtown",
        "rating": 4.6,
        "image_url": "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800",
        "description": "Authentic Japanese sushi and sashimi prepared by master chefs"
    },
    {
        "id": 3,
        "name": "Bella Italia",
        "cuisine": "Italian",
        "location": "Little Italy",
        "rating": 4.7,
        "image_url": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
        "description": "Traditional Italian cuisine with homemade pasta and wood-fired pizza"
    },
    {
        "id": 4,
        "name": "El Mariachi",
        "cuisine": "Mexican",
        "location": "West Side",
        "rating": 4.5,
        "image_url": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800",
        "description": "Vibrant Mexican restaurant with live mariachi music on weekends"
    },
    {
        "id": 5,
        "name": "The Steakhouse",
        "cuisine": "American",
        "location": "Financial District",
        "rating": 4.9,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
        "description": "Premium steakhouse featuring the finest cuts of beef and seafood"
    },
    {
        "id": 6,
        "name": "Spice Garden",
        "cuisine": "Indian",
        "location": "East Village",
        "rating": 4.4,
        "image_url": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
        "description": "Aromatic Indian cuisine with traditional tandoori specialties"
    }
]

bookings_db = []
booking_counter = 1

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/restaurants", response_model=List[Restaurant])
async def get_restaurants():
    return restaurants_db

@app.get("/api/restaurants/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(restaurant_id: int):
    restaurant = next((r for r in restaurants_db if r["id"] == restaurant_id), None)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant

@app.post("/api/bookings", response_model=Booking)
async def create_booking(booking: BookingRequest):
    global booking_counter
    
    restaurant = next((r for r in restaurants_db if r["id"] == booking.restaurant_id), None)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    confirmation_number = f"BK{booking_counter:06d}"
    
    new_booking = {
        "id": booking_counter,
        "restaurant_id": booking.restaurant_id,
        "date": booking.date,
        "time": booking.time,
        "guests": booking.guests,
        "name": booking.name,
        "email": booking.email,
        "phone": booking.phone,
        "confirmation_number": confirmation_number
    }
    
    bookings_db.append(new_booking)
    booking_counter += 1
    
    return new_booking

@app.get("/api/bookings", response_model=List[Booking])
async def get_bookings():
    return bookings_db
