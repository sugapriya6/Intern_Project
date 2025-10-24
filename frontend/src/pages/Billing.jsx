import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../lib/api'

export default function BillingPage() {
  const [params] = useSearchParams()
  const orderId = params.get('orderId')
  const [invoice, setInvoice] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/billing/invoice/${orderId}`)
        setInvoice(data)
      } catch (e) { setErr('Failed to load invoice') }
    })()
  }, [orderId])
  if (!orderId) return <div className="container">Missing orderId</div>
  if (err) return <div className="container"><div className="alert alert-danger">{err}</div></div>
  if (!invoice) return <div className="container">Loading...</div>
  return (
    <div className="container">
      <h3 className="mb-3">Invoice #{invoice.orderId}</h3>
      <div className="card">
        <div className="card-body">
          <div className="mb-3 text-muted">Date: {new Date(invoice.createdAt).toLocaleString()}</div>
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
              <tbody>
                {invoice.items.map((it, idx) => (
                  <tr key={idx}><td>{it.name}</td><td>{it.quantity}</td><td>${Number(it.price).toFixed(2)}</td><td>${(it.quantity * it.price).toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="d-flex flex-column align-items-end gap-1">
            <div>Subtotal: ${invoice.subtotal.toFixed(2)}</div>
            <div>Tax (5%): ${invoice.tax.toFixed(2)}</div>
            <div className="fw-bold fs-5">Total: ${invoice.total.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
