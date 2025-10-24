import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import useAuth from '../hooks/useAuth'

export default function Checkout() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        if (!user) { nav('/login'); return }
        const { data } = await api.get('/cart')
        setCart(data)
      } catch (e) {
        setErr('Failed to load cart')
      } finally {
        setLoading(false)
      }
    })()
  }, [user, nav])

  const subtotal = useMemo(() => cart.reduce((s,it)=> s + Number(it.price) * Number(it.quantity), 0), [cart])
  const tax = useMemo(() => +(subtotal * 0.05).toFixed(2), [subtotal])
  const total = useMemo(() => +(subtotal + tax).toFixed(2), [subtotal, tax])

  const placeOrder = async () => {
    setPlacing(true); setErr('')
    try {
      const { data } = await api.post('/orders')
      nav(`/billing?orderId=${data.orderId}`)
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="container" style={{maxWidth: 800}}>
      <h3 className="mb-3">Checkout</h3>
      {err && <div className="alert alert-danger">{err}</div>}
      {loading ? <div>Loading...</div> : (
        cart.length === 0 ? (
          <div className="alert alert-info">Your cart is empty. <Link to="/products">Continue shopping</Link>.</div>
        ) : (
          <div className="row g-4">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title mb-3">Order Summary</h5>
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
                      <tbody>
                        {cart.map(it => (
                          <tr key={it.productId}>
                            <td>{it.name}</td>
                            <td>${Number(it.price).toFixed(2)}</td>
                            <td>{it.quantity}</td>
                            <td>${(Number(it.price) * Number(it.quantity)).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="d-flex flex-column align-items-end gap-1">
                    <div>Subtotal: ${subtotal.toFixed(2)}</div>
                    <div>Tax (5%): ${tax.toFixed(2)}</div>
                    <div className="fw-bold fs-5">Total: ${total.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 d-flex justify-content-between">
              <Link className="btn btn-outline-secondary" to="/cart">Back to Cart</Link>
              <button className="btn btn-primary" onClick={placeOrder} disabled={placing}>{placing ? 'Placing...' : 'Confirm Order'}</button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
