import { useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Products from './pages/Products'
import Cart from './pages/Cart'
import Billing from './pages/Billing'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import Checkout from './pages/Checkout'
import api from './lib/api'
import useAuth from './hooks/useAuth'


export default function App() {
  const nav = useNavigate()
  const { user, login, register, logout } = useAuth()
  const [cart, setCart] = useState([])

  const fetchCart = async () => {
    if (!user) { setCart([]); return }
    const { data } = await api.get('/cart')
    setCart(data)
  }

  useEffect(() => { fetchCart() }, [user])

  const addToCart = async (productId, quantity) => {
    if (!user) { nav('/login'); return }
    await api.post('/cart/add', { productId, quantity })
    alert('Added to cart')
    await fetchCart()
  }
  const updateQty = async (productId, quantity) => { await api.put('/cart/update', { productId, quantity }); await fetchCart() }
  const removeItem = async (productId) => { await api.delete(`/cart/${productId}`); await fetchCart() }
  const goToCheckout = () => { nav('/checkout') }

  return (
    <div>
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onLogin={login} onSuccess={()=>nav('/products')} />} />
        <Route path="/register" element={<Register onRegister={register} onSuccess={()=>nav('/products')} />} />
        <Route path="/products" element={<Products onAddToCart={addToCart} />} />
        <Route path="/cart" element={<Cart cart={cart} onUpdateQty={updateQty} onRemove={removeItem} onPlaceOrder={goToCheckout} />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/checkout" element={<Checkout />} />
      </Routes>
    </div>
  )
}
