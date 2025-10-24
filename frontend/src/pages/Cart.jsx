import { useMemo } from 'react'

export default function Cart({ cart, onUpdateQty, onRemove, onPlaceOrder }) {
  const total = useMemo(() => cart.reduce((s,it)=> s + it.price * it.quantity, 0), [cart])
  return (
    <div className="container">
      <h3 className="mb-3">Your Cart</h3>
      {cart.length === 0 ? <div className="alert alert-info">Cart is empty.</div> : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>
            <tbody>
              {cart.map(it => (
                <tr key={it.productId}>
                  <td>{it.name}</td>
                  <td>${Number(it.price).toFixed(2)}</td>
                  <td style={{maxWidth: 100}}>
                    <input type="number" min={1} className="form-control" value={it.quantity}
                      onChange={e=>onUpdateQty(it.productId, Number(e.target.value))} />
                  </td>
                  <td>${(it.price * it.quantity).toFixed(2)}</td>
                  <td><button className="btn btn-sm btn-outline-danger" onClick={()=>onRemove(it.productId)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="d-flex justify-content-end gap-3">
            <div className="fw-bold fs-5">Total: ${total.toFixed(2)}</div>
            <button className="btn btn-primary" onClick={onPlaceOrder}>Place Order</button>
          </div>
        </div>
      )}
    </div>
  )
}
