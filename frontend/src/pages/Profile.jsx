import { Link } from 'react-router-dom'

export default function Profile({ user }) {
  if (!user) return (
    <div className="container">
      <div className="alert alert-info mt-3">Please login to view your profile.</div>
      <Link to="/login" className="btn btn-primary mt-2">Go to Login</Link>
    </div>
  )
  return (
    <div className="container">
      <h3 className="mb-3">Your Profile</h3>
      <div className="card">
        <div className="card-body">
          <div className="mb-2"><span className="text-muted">Name:</span> {user.name}</div>
          <div className="mb-2"><span className="text-muted">Email:</span> {user.email}</div>
        </div>
      </div>
    </div>
  )
}
