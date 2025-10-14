import { useState, useEffect } from 'react'
import './App.css'
import { Calendar, Clock, Users, Star, MapPin, Phone, Mail, User, ChefHat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Restaurant {
  id: number
  name: string
  cuisine: string
  location: string
  rating: number
  image_url: string
  description: string
}

interface BookingForm {
  restaurant_id: number
  date: string
  time: string
  guests: number
  name: string
  email: string
  phone: string
}

interface Booking {
  id: number
  restaurant_id: number
  date: string
  time: string
  guests: number
  name: string
  email: string
  phone: string
  confirmation_number: string
}

function App() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [formData, setFormData] = useState<BookingForm>({
    restaurant_id: 0,
    date: '',
    time: '',
    guests: 2,
    name: '',
    email: '',
    phone: ''
  })

  useEffect(() => {
    fetchRestaurants()
  }, [])

  const fetchRestaurants = async () => {
    try {
      const response = await fetch(`${API_URL}/api/restaurants`)
      const data = await response.json()
      setRestaurants(data)
    } catch (error) {
      console.error('Error fetching restaurants:', error)
    }
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      setBooking(data)
      setIsBookingOpen(false)
    } catch (error) {
      console.error('Error creating booking:', error)
    }
  }

  const openBookingDialog = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant)
    setFormData({
      ...formData,
      restaurant_id: restaurant.id
    })
    setIsBookingOpen(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <ChefHat className="w-8 h-8 text-orange-600" />
            <h1 className="text-3xl font-bold text-gray-900">Restaurant Reservations</h1>
          </div>
          <p className="text-gray-600 mt-2">Find and book your perfect dining experience</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {booking && (
          <Card className="mb-8 bg-green-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800">Booking Confirmed!</CardTitle>
              <CardDescription className="text-green-700">
                Confirmation Number: <strong>{booking.confirmation_number}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-green-800">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold">Date & Time</p>
                  <p>{booking.date} at {booking.time}</p>
                </div>
                <div>
                  <p className="font-semibold">Guests</p>
                  <p>{booking.guests} people</p>
                </div>
                <div>
                  <p className="font-semibold">Name</p>
                  <p>{booking.name}</p>
                </div>
                <div>
                  <p className="font-semibold">Contact</p>
                  <p>{booking.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((restaurant) => (
            <Card key={restaurant.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 overflow-hidden">
                <img
                  src={restaurant.image_url}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'https://placehold.co/600x400/png'
                  }}
                />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{restaurant.name}</span>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-normal text-gray-700">{restaurant.rating}</span>
                  </div>
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {restaurant.location} • {restaurant.cuisine}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm">{restaurant.description}</p>
              </CardContent>
              <CardFooter>
                <Dialog open={isBookingOpen && selectedRestaurant?.id === restaurant.id} onOpenChange={setIsBookingOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full bg-orange-600 hover:bg-orange-700"
                      onClick={() => openBookingDialog(restaurant)}
                    >
                      Book a Table
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Book a Table at {selectedRestaurant?.name}</DialogTitle>
                      <DialogDescription>
                        Fill in your details to reserve a table
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBooking} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="date">Date</Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <Input
                              id="date"
                              type="date"
                              required
                              className="pl-10"
                              value={formData.date}
                              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="time">Time</Label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <Input
                              id="time"
                              type="time"
                              required
                              className="pl-10"
                              value={formData.time}
                              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="guests">Number of Guests</Label>
                        <div className="relative">
                          <Users className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                          <Input
                            id="guests"
                            type="number"
                            min="1"
                            max="20"
                            required
                            className="pl-10"
                            value={formData.guests}
                            onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                          <Input
                            id="name"
                            type="text"
                            required
                            className="pl-10"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            required
                            className="pl-10"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                          <Input
                            id="phone"
                            type="tel"
                            required
                            className="pl-10"
                            placeholder="+1 (555) 000-0000"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          />
                        </div>
                      </div>
                      <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                        Confirm Booking
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>

      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-600">
          <p>© 2024 Restaurant Reservations. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
