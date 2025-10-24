import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="container">
      <div className="p-5 bg-white shadow-sm rounded">
        <h1 className="mb-2">Welcome to Grocery</h1>
        <p className="text-muted">Browse products, manage your cart, and checkout seamlessly.</p>
        <Link to="/products" className="btn btn-primary">Shop Now</Link>
      </div>
    </div>
  )
}
