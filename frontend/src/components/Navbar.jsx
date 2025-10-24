import { Link } from 'react-router-dom'

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar bg-white shadow-sm mb-4">
      <div className="container d-flex align-items-center justify-content-between">
        <Link className="navbar-brand fw-bold" to="/">Grocery</Link>
        <div className="d-flex align-items-center gap-3">
          <Link className="nav-link" to="/">Home</Link>
          <Link className="nav-link" to="/products">Products</Link>
          <Link className="nav-link" to="/cart">Cart</Link>
          <Link className="nav-link text-danger" to="/admin">Admin</Link>
          {user ? (
            <div className="d-flex align-items-center gap-3">
              <Link className="nav-link" to="/profile">Profile</Link>
              <span className="text-muted">Hello, {user.name}</span>
              <button className="btn btn-outline-danger btn-sm" onClick={onLogout}>Logout</button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <Link className="btn btn-outline-primary btn-sm" to="/login">Login</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
